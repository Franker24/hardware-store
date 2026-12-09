import { LuEye, LuEyeOff, LuPencil, LuPlus, LuSearch, LuTrash2 } from 'react-icons/lu';
import { useMemo, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { DataTable, type DataColumn } from '../../components/ui/DataTable';
import { EmptyState } from '../../components/ui/EmptyState';
import { Input } from '../../components/ui/Input';
import { ProductImage } from '../../components/ui/ProductImage';
import { Select } from '../../components/ui/Select';
import { AvailabilityBadge, LowStockBadge, PublishedBadge } from '../../components/ui/StatusPill';
import { useStoreContext } from '../../context/StoreContext';
import { isLowStock, resolvePrice } from '../../domain/pricing';
import { normalizeText } from '../../domain/slug';
import type { Product } from '../../domain/types';
import { ProductFormDrawer } from '../../features/admin/ProductFormDrawer';
import { useCatalogStore } from '../../stores/catalogStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { useToastStore } from '../../stores/toastStore';
import { formatARS } from '../../utils/format';

export default function ProductsAdminPage() {
  const { storeId } = useStoreContext();
  const products = useCatalogStore((s) => s.products);
  const categories = useCatalogStore((s) => s.categories);
  const brands = useCatalogStore((s) => s.brands);
  const promotions = useCatalogStore((s) => s.promotions);
  const saveProduct = useCatalogStore((s) => s.saveProduct);
  const deleteProduct = useCatalogStore((s) => s.deleteProduct);
  const bulkUpdatePublished = useCatalogStore((s) => s.bulkUpdatePublished);
  const bulkDeleteProducts = useCatalogStore((s) => s.bulkDeleteProducts);
  const settings = useSettingsStore((s) => s.settings);
  const pushToast = useToastStore((s) => s.push);

  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [brandFilter, setBrandFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft' | 'low_stock' | 'no_price'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);

  const catMap = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);
  const brandMap = useMemo(() => new Map(brands.map((b) => [b.id, b.name])), [brands]);

  const filteredProducts = useMemo(() => {
    const q = normalizeText(query);
    return products.filter((p) => {
      if (catFilter !== 'all' && p.categoryId !== catFilter) return false;
      if (brandFilter !== 'all' && (p.brandId ?? '') !== brandFilter) return false;
      if (statusFilter === 'published' && !p.published) return false;
      if (statusFilter === 'draft' && p.published) return false;
      if (statusFilter === 'low_stock' && !isLowStock(p)) return false;
      if (statusFilter === 'no_price' && typeof p.regularPrice === 'number') return false;
      if (q) {
        const hay = normalizeText(`${p.name} ${p.sku ?? ''} ${p.model ?? ''}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, query, catFilter, brandFilter, statusFilter]);

  const openNew = () => {
    setEditingProduct(null);
    setDrawerOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingProduct(p);
    setDrawerOpen(true);
  };

  const handleDeleteOne = async () => {
    if (!confirmDelete) return;
    const backup = { ...confirmDelete };
    setConfirmDelete(null);
    setSelectedIds((prev) => prev.filter((id) => id !== backup.id));
    await deleteProduct(storeId, backup.id, backup.name);

    pushToast({
      title: `Producto eliminado: ${backup.name}`,
      variant: 'warning',
      durationMs: 6500,
      action: {
        label: 'Deshacer',
        onClick: () => {
          void saveProduct(backup, `Restaurado producto: ${backup.name}`);
        },
      },
    });
  };

  const handleBulkPublish = async (pub: boolean) => {
    await bulkUpdatePublished(storeId, selectedIds, pub);
    pushToast({
      title: `${selectedIds.length} productos ${pub ? 'publicados' : 'pasados a borrador'}`,
      variant: 'success',
    });
    setSelectedIds([]);
  };

  const handleBulkDeleteConfirm = async () => {
    const count = selectedIds.length;
    await bulkDeleteProducts(storeId, selectedIds);
    setSelectedIds([]);
    setConfirmBulkDelete(false);
    pushToast({
      title: `Se eliminaron ${count} productos`,
      variant: 'warning',
    });
  };

  const columns: DataColumn<Product>[] = [
    {
      key: 'name',
      header: 'Producto',
      sortable: true,
      sortValue: (row) => row.name,
      render: (row) => (
        <div className="flex items-center gap-3 min-w-[200px] max-w-xs">
          <div className="w-11 h-11 rounded overflow-hidden border border-line bg-paper-deep shrink-0">
            <ProductImage
              src={row.images[0]?.src}
              alt={row.name}
              visualType={row.images[0]?.visualType}
            />
          </div>
          <div className="min-w-0">
            <p className="font-medium text-ink truncate">{row.name}</p>
            <p className="font-mono text-[11px] text-muted truncate">
              {row.sku ?? 'Sin SKU'}
              {row.model ? ` · ${row.model}` : ''}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Categoría',
      sortable: true,
      sortValue: (row) => catMap.get(row.categoryId) ?? '',
      render: (row) => (
        <div className="text-xs">
          <p className="text-ink">{catMap.get(row.categoryId) ?? '—'}</p>
          {row.brandId && (
            <p className="text-muted">{brandMap.get(row.brandId) ?? ''}</p>
          )}
        </div>
      ),
    },
    {
      key: 'price',
      header: 'Precio',
      align: 'right',
      sortable: true,
      sortValue: (row) => row.regularPrice ?? -1,
      render: (row) => {
        const pv = resolvePrice(row, promotions, settings?.payment ?? {});
        if (!pv.regular) {
          return <span className="font-mono text-xs text-accent-ink">Consultar</span>;
        }
        return (
          <div className="text-right font-mono text-xs">
            <p className="font-medium text-ink">{formatARS(pv.sale ?? pv.regular)}</p>
            {pv.sale && (
              <p className="text-[10px] text-accent-ink">{pv.discountPercent}% OFF activo</p>
            )}
          </div>
        );
      },
    },
    {
      key: 'stock',
      header: 'Disponibilidad',
      render: (row) => (
        <div className="flex flex-col items-start gap-1">
          <AvailabilityBadge status={row.availability} />
          {isLowStock(row) && <LowStockBadge stock={row.stock} />}
        </div>
      ),
    },
    {
      key: 'published',
      header: 'Estado',
      render: (row) => <PublishedBadge published={row.published} />,
    },
    {
      key: 'actions',
      header: 'Acciones',
      align: 'right',
      render: (row) => (
        <div
          className="inline-flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => openEdit(row)}
            aria-label={`Editar ${row.name}`}
            className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-line bg-surface hover:border-ink text-ink cursor-pointer"
          >
            <LuPencil size={14} strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => setConfirmDelete(row)}
            aria-label={`Eliminar ${row.name}`}
            className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-line bg-surface hover:border-danger text-muted hover:text-danger cursor-pointer"
          >
            <LuTrash2 size={14} strokeWidth={1.5} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-label-mono text-accent-ink mb-1">Catálogo</p>
          <h1 className="text-display-l text-ink">Productos</h1>
          <p className="text-sm text-muted mt-1">
            Administrá artículos, precios de referencia, stock y publicación en la tienda.
          </p>
        </div>
        <Button
          variant="primary-ink"
          size="md"
          leftIcon={<LuPlus size={16} strokeWidth={1.5} />}
          onClick={openNew}
        >
          Nuevo producto
        </Button>
      </div>

      {/* Filtros */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-lg border border-line bg-surface p-4">
        <div className="relative">
          <LuSearch
            size={15}
            strokeWidth={1.5}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar nombre, SKU o modelo..."
            aria-label="Buscar productos"
            className="pl-9"
          />
        </div>

        <Select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          aria-label="Filtrar por categoría"
        >
          <option value="all">Todas las categorías</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>

        <Select
          value={brandFilter}
          onChange={(e) => setBrandFilter(e.target.value)}
          aria-label="Filtrar por marca"
        >
          <option value="all">Todas las marcas</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </Select>

        <Select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(
              e.target.value as 'all' | 'published' | 'draft' | 'low_stock' | 'no_price'
            )
          }
          aria-label="Filtrar por estado"
        >
          <option value="all">Todos los estados ({products.length})</option>
          <option value="published">Publicados</option>
          <option value="draft">Borradores</option>
          <option value="low_stock">Stock bajo</option>
          <option value="no_price">Sin precio («Consultar»)</option>
        </Select>
      </div>

      {/* Barra de acciones masivas */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-accent bg-accent-soft/60 px-4 py-3">
          <span className="text-sm font-medium text-ink">
            {selectedIds.length}{' '}
            {selectedIds.length === 1 ? 'producto seleccionado' : 'productos seleccionados'}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<LuEye size={14} />}
              onClick={() => handleBulkPublish(true)}
            >
              Publicar
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<LuEyeOff size={14} />}
              onClick={() => handleBulkPublish(false)}
            >
              Pasar a borrador
            </Button>
            <Button
              variant="danger"
              size="sm"
              leftIcon={<LuTrash2 size={14} />}
              onClick={() => setConfirmBulkDelete(true)}
            >
              Eliminar
            </Button>
          </div>
        </div>
      )}

      <DataTable
        caption="Listado administrativo de productos"
        rows={filteredProducts}
        columns={columns}
        selectable
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        onRowClick={openEdit}
        emptyState={
          <EmptyState
            title="Sin productos que coincidan"
            description="Ajustá los filtros de búsqueda o creá un nuevo artículo en el catálogo."
            actionLabel="Limpiar filtros"
            onAction={() => {
              setQuery('');
              setCatFilter('all');
              setBrandFilter('all');
              setStatusFilter('all');
            }}
          />
        }
      />

      <ProductFormDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        product={editingProduct}
      />

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleDeleteOne}
        title="¿Eliminar producto?"
        message={`Vas a quitar «${confirmDelete?.name}» del catálogo de la tienda. Podrás deshacerlo durante unos segundos luego de confirmar.`}
        confirmLabel="Eliminar producto"
      />

      <ConfirmDialog
        open={confirmBulkDelete}
        onClose={() => setConfirmBulkDelete(false)}
        onConfirm={handleBulkDeleteConfirm}
        title="¿Eliminar productos seleccionados?"
        message={`Se eliminarán ${selectedIds.length} productos del catálogo local de demostración.`}
        confirmLabel="Eliminar selección"
      />
    </div>
  );
}
