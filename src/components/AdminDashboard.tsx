import React, { useEffect, useState } from 'react';
import { signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  ArrowLeft,
  Check,
  Copy,
  Database,
  Edit3,
  Eye,
  EyeOff,
  LogOut,
  Plus,
  Settings,
  Shield,
  Star,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { INITIAL_SEED_PRODUCTS } from '../data/seedCatalog';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
  sanitizeId,
} from '../lib/firebase';
import type {
  AdminUser,
  OwnershipState,
  Product,
  ProductCategory,
  ProductCondition,
  StoreSettings,
} from '../types/store';
import { formatBRL } from '../utils/whatsapp';
import { ProductImage } from './ProductImage';
import { SmartLogo } from './SmartLogo';

interface AdminDashboardProps {
  currentUser: User;
  isOwner: boolean;
  ownershipState: OwnershipState | null;
  storeSettings: StoreSettings;
  onExitAdmin: () => void;
}

type AdminTab = 'produtos' | 'loja' | 'acessos';

const PRESET_IMAGES = [
  { label: 'iPhone Pro', url: '/src/assets/images/prod_iphone_pro_1797547705452.jpg' },
  { label: 'Xiaomi 14', url: '/src/assets/images/prod_xiaomi_phone_1797547705457.jpg' },
  { label: 'MacBook Pro', url: '/src/assets/images/prod_macbook_pro_1797547706466.jpg' },
  { label: 'PC Workstation', url: '/src/assets/images/prod_pc_setup_1797547706313.jpg' },
  { label: 'iPad Air', url: '/src/assets/images/prod_ipad_tablet_1797547706131.jpg' },
  { label: 'Áudio / Fone', url: '/src/assets/images/prod_audio_acessorio_1797547707236.jpg' },
  { label: 'iPhone Seminovo', url: '/assets/products/iphone-seminovo.svg' },
  { label: 'Notebook Dell', url: '/assets/products/notebook-dell.svg' },
  { label: 'Tablet Samsung', url: '/assets/products/tablet-samsung.svg' },
  { label: 'Carregador GaN', url: '/assets/products/carregador-gan.svg' },
];

const EMPTY_PRODUCT_FORM = {
  id: '',
  name: '',
  brand: '',
  category: 'Celulares' as ProductCategory,
  condition: 'Novo' as ProductCondition,
  price: '0',
  inStock: true,
  featured: false,
  visible: true,
  imageUrl: PRESET_IMAGES[0].url,
  description: '',
  storage: '',
  ram: '',
  processor: '',
  screen: '',
  camera: '',
  battery: '',
  color: '',
  warranty: '',
  includedItems: '',
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentUser,
  isOwner,
  ownershipState,
  storeSettings,
  onExitAdmin,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('produtos');
  const [products, setProducts] = useState<Product[]>([]);
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [statusBanner, setStatusBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null,
  );

  // Product editor state
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [savingProduct, setSavingProduct] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Store settings form
  const [settingsForm, setSettingsForm] = useState<StoreSettings>(storeSettings);
  const [savingSettings, setSavingSettings] = useState(false);

  // Access management state
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<'owner' | 'admin'>('owner');
  const [savingAdmin, setSavingAdmin] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Ownership transfer state
  const [transferTargetUid, setTransferTargetUid] = useState('');
  const [transferTargetEmail, setTransferTargetEmail] = useState('');
  const [transferTargetName, setTransferTargetName] = useState('');
  const [transferConfirmText, setTransferConfirmText] = useState('');
  const [transferring, setTransferring] = useState(false);

  useEffect(() => {
    setSettingsForm(storeSettings);
  }, [storeSettings]);

  // Real-time Products subscription (including hidden ones for verified admins)
  useEffect(() => {
    const q = query(collection(db, 'products'), limit(200));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: Product[] = snap.docs.map((d) => ({
          ...(d.data() as Omit<Product, 'id'>),
          id: d.id,
        }));
        setProducts(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'products');
      },
    );
    return unsub;
  }, []);

  // Real-time Admins subscription
  useEffect(() => {
    const q = query(collection(db, 'admins'), limit(50));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: AdminUser[] = snap.docs.map((d) => ({
          ...(d.data() as AdminUser),
          uid: d.id,
        }));
        setAdmins(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'admins');
      },
    );
    return unsub;
  }, []);

  const flashBanner = (type: 'ok' | 'err', text: string) => {
    setStatusBanner({ type, text });
    window.setTimeout(() => {
      setStatusBanner((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  const handleSeedProducts = async () => {
    setSeeding(true);
    try {
      const batch = writeBatch(db);
      for (const item of INITIAL_SEED_PRODUCTS) {
        const ref = doc(db, 'products', item.id);
        batch.set(ref, {
          name: item.name.slice(0, 140),
          brand: item.brand.slice(0, 60),
          category: item.category,
          condition: item.condition,
          price: item.price,
          inStock: item.inStock,
          featured: item.featured,
          visible: item.visible,
          imageUrl: item.imageUrl.slice(0, 500),
          description: item.description.slice(0, 2500),
          specs: {
            storage: item.specs.storage.slice(0, 120),
            ram: item.specs.ram.slice(0, 120),
            processor: item.specs.processor.slice(0, 140),
            screen: item.specs.screen.slice(0, 140),
            camera: item.specs.camera.slice(0, 180),
            battery: item.specs.battery.slice(0, 140),
            color: item.specs.color.slice(0, 80),
            warranty: item.specs.warranty.slice(0, 140),
            includedItems: item.specs.includedItems.slice(0, 400),
          },
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          updatedBy: currentUser.uid,
        });
      }
      // Also persist default store settings if not yet created
      const settingsRef = doc(db, 'settings', 'store');
      batch.set(settingsRef, {
        companyName: settingsForm.companyName.slice(0, 80),
        whatsapp: settingsForm.whatsapp.slice(0, 30),
        phone: settingsForm.phone.slice(0, 30),
        instagram: settingsForm.instagram.slice(0, 80),
        address: settingsForm.address.slice(0, 240),
        addressComplement: settingsForm.addressComplement.slice(0, 120),
        hoursWeekdays: settingsForm.hoursWeekdays.slice(0, 80),
        hoursSaturday: settingsForm.hoursSaturday.slice(0, 80),
        hoursNote: settingsForm.hoursNote.slice(0, 120),
        mapsQuery: settingsForm.mapsQuery.slice(0, 300),
        updatedAt: serverTimestamp(),
        updatedBy: currentUser.uid,
      });

      await batch.commit();
      flashBanner('ok', '10 produtos de exemplo e dados iniciais importados para o Firestore.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    } finally {
      setSeeding(false);
    }
  };

  const openCreateForm = () => {
    setEditingProductId(null);
    setProductForm(EMPTY_PRODUCT_FORM);
    setShowProductForm(true);
  };

  const openEditForm = (product: Product) => {
    setEditingProductId(product.id);
    setProductForm({
      id: product.id,
      name: product.name,
      brand: product.brand,
      category: product.category,
      condition: product.condition,
      price: String(product.price),
      inStock: product.inStock,
      featured: product.featured,
      visible: product.visible,
      imageUrl: product.imageUrl,
      description: product.description,
      storage: product.specs.storage,
      ram: product.specs.ram,
      processor: product.specs.processor,
      screen: product.specs.screen,
      camera: product.specs.camera,
      battery: product.specs.battery,
      color: product.specs.color,
      warranty: product.specs.warranty,
      includedItems: product.specs.includedItems,
    });
    setShowProductForm(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(productForm.price.replace(',', '.'));
    if (Number.isNaN(numericPrice) || numericPrice < 0 || numericPrice > 1000000) {
      flashBanner('err', 'Informe um preço válido entre R$ 0 e R$ 1.000.000.');
      return;
    }

    setSavingProduct(true);
    const targetId = editingProductId || sanitizeId(productForm.name);
    const path = `products/${targetId}`;

    const payload = {
      name: productForm.name.trim().slice(0, 140),
      brand: productForm.brand.trim().slice(0, 60),
      category: productForm.category,
      condition: productForm.condition,
      price: numericPrice,
      inStock: productForm.inStock,
      featured: productForm.featured,
      visible: productForm.visible,
      imageUrl: productForm.imageUrl.trim().slice(0, 500) || PRESET_IMAGES[0].url,
      description: productForm.description.trim().slice(0, 2500),
      specs: {
        storage: productForm.storage.trim().slice(0, 120),
        ram: productForm.ram.trim().slice(0, 120),
        processor: productForm.processor.trim().slice(0, 140),
        screen: productForm.screen.trim().slice(0, 140),
        camera: productForm.camera.trim().slice(0, 180),
        battery: productForm.battery.trim().slice(0, 140),
        color: productForm.color.trim().slice(0, 80),
        warranty: productForm.warranty.trim().slice(0, 140),
        includedItems: productForm.includedItems.trim().slice(0, 400),
      },
      updatedAt: serverTimestamp(),
      updatedBy: currentUser.uid,
    };

    try {
      if (editingProductId) {
        await updateDoc(doc(db, 'products', targetId), payload);
        flashBanner('ok', 'Produto atualizado em tempo real.');
      } else {
        await setDoc(doc(db, 'products', targetId), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        flashBanner('ok', 'Novo produto cadastrado em tempo real.');
      }
      setShowProductForm(false);
    } catch (error) {
      handleFirestoreError(error, editingProductId ? OperationType.UPDATE : OperationType.CREATE, path);
    } finally {
      setSavingProduct(false);
    }
  };

  const handleToggleProductField = async (
    product: Product,
    field: 'featured' | 'visible' | 'inStock',
  ) => {
    const path = `products/${product.id}`;
    try {
      await updateDoc(doc(db, 'products', product.id), {
        [field]: !product[field],
        updatedAt: serverTimestamp(),
        updatedBy: currentUser.uid,
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    const path = `products/${productId}`;
    try {
      await deleteDoc(doc(db, 'products', productId));
      setConfirmDeleteId(null);
      flashBanner('ok', 'Produto excluído do catálogo.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await setDoc(doc(db, 'settings', 'store'), {
        companyName: settingsForm.companyName.trim().slice(0, 80),
        whatsapp: settingsForm.whatsapp.trim().slice(0, 30),
        phone: settingsForm.phone.trim().slice(0, 30),
        instagram: settingsForm.instagram.trim().slice(0, 80),
        address: settingsForm.address.trim().slice(0, 240),
        addressComplement: settingsForm.addressComplement.trim().slice(0, 120),
        hoursWeekdays: settingsForm.hoursWeekdays.trim().slice(0, 80),
        hoursSaturday: settingsForm.hoursSaturday.trim().slice(0, 80),
        hoursNote: settingsForm.hoursNote.trim().slice(0, 120),
        mapsQuery: settingsForm.mapsQuery.trim().slice(0, 300),
        updatedAt: serverTimestamp(),
        updatedBy: currentUser.uid,
      });
      flashBanner('ok', 'Dados da loja atualizados no site público em tempo real.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/store');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    const uid = newAdminUid.trim();
    if (!/^[a-zA-Z0-9_-]{4,128}$/.test(uid)) {
      flashBanner('err', 'UID inválido. Cole exatamente o UID exibido para o usuário.');
      return;
    }

    setSavingAdmin(true);
    try {
      await setDoc(doc(db, 'admins', uid), {
        uid,
        email: newAdminEmail.trim().slice(0, 160),
        displayName: newAdminName.trim().slice(0, 120),
        role: newAdminRole,
        addedBy: currentUser.uid,
        createdAt: serverTimestamp(),
      });
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminName('');
      flashBanner('ok', 'Lojista autorizado com sucesso.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `admins/${uid}`);
    } finally {
      setSavingAdmin(false);
    }
  };

  const handleRemoveAdmin = async (uid: string) => {
    try {
      await deleteDoc(doc(db, 'admins', uid));
      flashBanner('ok', 'Acesso removido.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `admins/${uid}`);
    }
  };

  const handleTransferOwnership = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetUid = transferTargetUid.trim();
    if (!/^[a-zA-Z0-9_-]{4,128}$/.test(targetUid) || targetUid === currentUser.uid) {
      flashBanner('err', 'Informe o UID válido do empresário cliente (diferente do seu UID atual).');
      return;
    }
    if (transferConfirmText.trim().toUpperCase() !== 'TRANSFERIR') {
      flashBanner('err', 'Digite TRANSFERIR para confirmar a revogação definitiva do seu acesso.');
      return;
    }

    const existingTarget = admins.find((a) => a.uid === targetUid);
    const targetEmail = (existingTarget?.email || transferTargetEmail).trim();
    const targetName = (existingTarget?.displayName || transferTargetName).trim();

    if (!targetEmail || !targetName) {
      flashBanner('err', 'Preencha o e-mail e nome do novo proprietário para concluir a transferência.');
      return;
    }

    setTransferring(true);
    try {
      const batch = writeBatch(db);
      // 1. Ensure client account is registered as 'owner'
      batch.set(doc(db, 'admins', targetUid), {
        uid: targetUid,
        email: targetEmail.slice(0, 160),
        displayName: targetName.slice(0, 120),
        role: 'owner',
        addedBy: currentUser.uid,
        createdAt: serverTimestamp(),
      });

      // 2. Write immutable ownership sentinel (permanently revokes bootstrap developer email)
      batch.set(doc(db, 'system', 'ownership'), {
        transferred: true,
        ownerUid: targetUid,
        transferredBy: currentUser.uid,
        transferredAt: serverTimestamp(),
      });

      // 3. Remove developer doc from /admins if present
      if (admins.some((a) => a.uid === currentUser.uid)) {
        batch.delete(doc(db, 'admins', currentUser.uid));
      }

      await batch.commit();
      await signOut(auth);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'system/ownership');
    } finally {
      setTransferring(false);
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(text);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#090A0C] text-white">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0D0F13]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <SmartLogo size="sm" />
            <span className="hidden text-xs font-medium text-zinc-400 sm:inline">
              Painel Administrativo Privado
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#111318] px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-[#6CF600] hover:text-[#6CF600] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Ver Site Público</span>
            </button>

            <button
              type="button"
              onClick={() => signOut(auth)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-zinc-300 hover:border-red-400/50 hover:text-red-300 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Status Feedback Banner */}
        {statusBanner && (
          <div
            className={`mb-6 rounded-xl border px-4 py-3 text-sm font-medium ${
              statusBanner.type === 'ok'
                ? 'border-[#6CF600]/40 bg-[#6CF600]/10 text-[#6CF600]'
                : 'border-red-500/40 bg-red-500/10 text-red-200'
            }`}
          >
            {statusBanner.text}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('produtos')}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === 'produtos'
                  ? 'bg-[#6CF600] text-[#090A0C]'
                  : 'border border-white/10 bg-[#111318] text-zinc-300 hover:text-white'
              }`}
            >
              <Database className="h-4 w-4" />
              <span>Catálogo ({products.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('loja')}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === 'loja'
                  ? 'bg-[#6CF600] text-[#090A0C]'
                  : 'border border-white/10 bg-[#111318] text-zinc-300 hover:text-white'
              }`}
            >
              <Settings className="h-4 w-4" />
              <span>Dados da Loja</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('acessos')}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === 'acessos'
                  ? 'bg-[#6CF600] text-[#090A0C]'
                  : 'border border-white/10 bg-[#111318] text-zinc-300 hover:text-white'
              }`}
            >
              <Users className="h-4 w-4" />
              <span>Acessos</span>
            </button>
          </div>

          <div className="text-xs text-zinc-400">
            Conectado como <span className="font-semibold text-white">{currentUser.email}</span> ·{' '}
            <span className="text-[#6CF600]">{isOwner ? 'Proprietário' : 'Administrador'}</span>
          </div>
        </div>

        {/* TAB 1: PRODUCTS MANAGEMENT */}
        {activeTab === 'produtos' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-bold text-white">Produtos em Tempo Real</h1>
                <p className="text-sm text-zinc-400">
                  Qualquer alteração aqui atualiza a vitrine pública instantaneamente.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={seeding}
                  onClick={handleSeedProducts}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/15 bg-[#111318] px-4 py-2 text-xs font-semibold text-white hover:border-[#6CF600] hover:text-[#6CF600] disabled:opacity-50 cursor-pointer"
                >
                  <Database className="h-4 w-4" />
                  <span>{seeding ? 'Importando...' : 'Importar 10 Produtos de Exemplo'}</span>
                </button>

                <button
                  type="button"
                  onClick={openCreateForm}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#6CF600] px-4 py-2 text-xs font-bold text-[#090A0C] hover:bg-[#7EFF1F] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Novo Produto</span>
                </button>
              </div>
            </div>

            {/* Product Create/Edit Form */}
            {showProductForm && (
              <form
                onSubmit={handleSaveProduct}
                className="rounded-xl border border-[#6CF600]/40 bg-[#111318] p-6 space-y-6"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <h2 className="font-display text-lg font-bold text-white">
                    {editingProductId ? 'Editar Produto' : 'Cadastrar Novo Produto'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowProductForm(false)}
                    className="text-xs font-medium text-zinc-400 hover:text-white cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-zinc-300">Nome do Produto *</label>
                    <input
                      type="text"
                      required
                      maxLength={140}
                      value={productForm.name}
                      onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                      className="h-10 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-300">Marca *</label>
                    <input
                      type="text"
                      required
                      maxLength={60}
                      value={productForm.brand}
                      onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                      className="h-10 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-300">Categoria *</label>
                    <select
                      value={productForm.category}
                      onChange={(e) =>
                        setProductForm({ ...productForm, category: e.target.value as ProductCategory })
                      }
                      className="h-10 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                    >
                      <option value="Celulares">Celulares</option>
                      <option value="Notebooks">Notebooks</option>
                      <option value="PCs">PCs</option>
                      <option value="Tablets">Tablets</option>
                      <option value="Acessórios">Acessórios</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-300">Condição *</label>
                    <select
                      value={productForm.condition}
                      onChange={(e) =>
                        setProductForm({ ...productForm, condition: e.target.value as ProductCondition })
                      }
                      className="h-10 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                    >
                      <option value="Novo">Novo</option>
                      <option value="Seminovo">Seminovo</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-300">Preço (R$) *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="1000000"
                      required
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                      className="h-10 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3 font-mono text-sm text-white focus:border-[#6CF600] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Image URL + Quick Presets */}
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-zinc-300">
                    URL da Imagem do Produto *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={500}
                    value={productForm.imageUrl}
                    onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
                    className="h-10 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3 font-mono text-xs text-white focus:border-[#6CF600] focus:outline-none"
                  />
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {PRESET_IMAGES.map((preset) => (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => setProductForm({ ...productForm, imageUrl: preset.url })}
                        className="rounded border border-white/10 bg-[#090A0C] px-2.5 py-1 text-xs text-zinc-300 hover:border-[#6CF600] hover:text-[#6CF600] cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-300">Descrição Completa</label>
                  <textarea
                    rows={3}
                    maxLength={2500}
                    value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                    className="w-full rounded-lg border border-white/15 bg-[#090A0C] p-3 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                  />
                </div>

                {/* Complete Technical Specs */}
                <div className="border-t border-white/10 pt-4">
                  <h3 className="mb-3 text-sm font-semibold text-[#6CF600]">Ficha Técnica Completa</h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Armazenamento</label>
                      <input
                        type="text"
                        maxLength={120}
                        value={productForm.storage}
                        onChange={(e) => setProductForm({ ...productForm, storage: e.target.value })}
                        className="h-10 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Memória RAM</label>
                      <input
                        type="text"
                        maxLength={120}
                        value={productForm.ram}
                        onChange={(e) => setProductForm({ ...productForm, ram: e.target.value })}
                        className="h-10 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Processador</label>
                      <input
                        type="text"
                        maxLength={140}
                        value={productForm.processor}
                        onChange={(e) => setProductForm({ ...productForm, processor: e.target.value })}
                        className="h-10 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Tela</label>
                      <input
                        type="text"
                        maxLength={140}
                        value={productForm.screen}
                        onChange={(e) => setProductForm({ ...productForm, screen: e.target.value })}
                        className="h-10 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Câmera / Vídeo</label>
                      <input
                        type="text"
                        maxLength={180}
                        value={productForm.camera}
                        onChange={(e) => setProductForm({ ...productForm, camera: e.target.value })}
                        className="h-10 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Bateria / Energia</label>
                      <input
                        type="text"
                        maxLength={140}
                        value={productForm.battery}
                        onChange={(e) => setProductForm({ ...productForm, battery: e.target.value })}
                        className="h-10 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Cor</label>
                      <input
                        type="text"
                        maxLength={80}
                        value={productForm.color}
                        onChange={(e) => setProductForm({ ...productForm, color: e.target.value })}
                        className="h-10 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Garantia</label>
                      <input
                        type="text"
                        maxLength={140}
                        value={productForm.warranty}
                        onChange={(e) => setProductForm({ ...productForm, warranty: e.target.value })}
                        className="h-10 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Itens Inclusos</label>
                      <input
                        type="text"
                        maxLength={400}
                        value={productForm.includedItems}
                        onChange={(e) => setProductForm({ ...productForm, includedItems: e.target.value })}
                        className="h-10 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Visibility & Status Toggles */}
                <div className="flex flex-wrap items-center gap-6 border-t border-white/10 pt-4 text-sm">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={productForm.inStock}
                      onChange={(e) => setProductForm({ ...productForm, inStock: e.target.checked })}
                      className="h-4 w-4 accent-[#6CF600]"
                    />
                    <span>Em estoque</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={productForm.featured}
                      onChange={(e) => setProductForm({ ...productForm, featured: e.target.checked })}
                      className="h-4 w-4 accent-[#6CF600]"
                    />
                    <span>Destacar no catálogo</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={productForm.visible}
                      onChange={(e) => setProductForm({ ...productForm, visible: e.target.checked })}
                      className="h-4 w-4 accent-[#6CF600]"
                    />
                    <span>Exibir no site público</span>
                  </label>
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowProductForm(false)}
                    className="min-h-[42px] rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold text-zinc-300 hover:text-white cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={savingProduct}
                    className="min-h-[42px] rounded-lg bg-[#6CF600] px-6 py-2 text-xs font-bold text-[#090A0C] hover:bg-[#7EFF1F] disabled:opacity-50 cursor-pointer"
                  >
                    {savingProduct ? 'Salvando...' : 'Salvar Produto'}
                  </button>
                </div>
              </form>
            )}

            {/* Products List */}
            {products.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#111318] p-10 text-center">
                <p className="text-base font-semibold text-white">
                  O catálogo no banco de dados ainda está vazio.
                </p>
                <p className="mt-1 text-sm text-zinc-400">
                  Clique em &quot;Importar 10 Produtos de Exemplo&quot; acima para popular o banco na primeira vez ou cadastre um novo item.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#111318] p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#090A0C]">
                        <ProductImage
                          src={product.imageUrl}
                          alt={product.name}
                          category={product.category}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="text-xs text-zinc-400">
                          {product.brand} · {product.category} · {product.condition}
                        </p>
                        <h3 className="font-display text-base font-semibold text-white">
                          {product.name}
                        </h3>
                        <p className="font-mono text-sm font-semibold tabular-nums text-[#6CF600]">
                          {formatBRL(product.price)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleProductField(product, 'inStock')}
                        className={`min-h-[34px] rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                          product.inStock
                            ? 'border-[#6CF600]/40 bg-[#6CF600]/10 text-[#6CF600]'
                            : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                        }`}
                      >
                        {product.inStock ? 'Em estoque' : 'Sob consulta'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleProductField(product, 'featured')}
                        className={`inline-flex min-h-[34px] items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                          product.featured
                            ? 'border-[#6CF600]/40 bg-[#6CF600]/10 text-[#6CF600]'
                            : 'border-white/10 text-zinc-400 hover:text-white'
                        }`}
                      >
                        <Star className="h-3.5 w-3.5" />
                        <span>Destaque</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleProductField(product, 'visible')}
                        className={`inline-flex min-h-[34px] items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                          product.visible
                            ? 'border-white/15 text-zinc-200'
                            : 'border-red-500/30 bg-red-500/10 text-red-300'
                        }`}
                      >
                        {product.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                        <span>{product.visible ? 'Visível' : 'Oculto'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditForm(product)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-white/15 px-2.5 py-1 text-xs font-medium text-white hover:border-[#6CF600] hover:text-[#6CF600] cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>Editar</span>
                      </button>

                      {confirmDeleteId === product.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product.id)}
                            className="min-h-[34px] rounded-md bg-red-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-red-500 cursor-pointer"
                          >
                            Confirmar
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[34px] rounded-md border border-white/15 px-2 py-1 text-xs text-zinc-400 cursor-pointer"
                          >
                            Não
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(product.id)}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-white/15 px-2.5 py-1 text-xs font-medium text-zinc-400 hover:border-red-500/40 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Excluir</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: STORE SETTINGS */}
        {activeTab === 'loja' && (
          <form
            onSubmit={handleSaveSettings}
            className="max-w-3xl space-y-6 rounded-xl border border-white/10 bg-[#111318] p-6 sm:p-8"
          >
            <div>
              <h1 className="font-display text-2xl font-bold text-white">Dados da Loja</h1>
              <p className="mt-1 text-sm text-zinc-400">
                Atualize WhatsApp, telefone fixo, endereço e horários de funcionamento sem mexer no código.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-300">Nome da empresa</label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={settingsForm.companyName}
                  onChange={(e) => setSettingsForm({ ...settingsForm, companyName: e.target.value })}
                  className="h-11 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3.5 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-300">Instagram</label>
                <input
                  type="text"
                  maxLength={80}
                  value={settingsForm.instagram}
                  onChange={(e) => setSettingsForm({ ...settingsForm, instagram: e.target.value })}
                  className="h-11 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3.5 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-300">
                  WhatsApp de atendimento (com DDD)
                </label>
                <input
                  type="text"
                  required
                  maxLength={30}
                  value={settingsForm.whatsapp}
                  onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp: e.target.value })}
                  className="h-11 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3.5 font-mono text-sm text-white focus:border-[#6CF600] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-300">
                  Telefone fixo / secundário
                </label>
                <input
                  type="text"
                  maxLength={30}
                  value={settingsForm.phone}
                  onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                  className="h-11 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3.5 font-mono text-sm text-white focus:border-[#6CF600] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-300">Endereço completo</label>
                <input
                  type="text"
                  required
                  maxLength={240}
                  value={settingsForm.address}
                  onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                  className="h-11 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3.5 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-300">Ponto de referência</label>
                <input
                  type="text"
                  maxLength={120}
                  value={settingsForm.addressComplement}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, addressComplement: e.target.value })
                  }
                  className="h-11 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3.5 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-300">
                  Busca para rota no Google Maps
                </label>
                <input
                  type="text"
                  required
                  maxLength={300}
                  value={settingsForm.mapsQuery}
                  onChange={(e) => setSettingsForm({ ...settingsForm, mapsQuery: e.target.value })}
                  className="h-11 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3.5 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-300">Segunda a Sexta</label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={settingsForm.hoursWeekdays}
                  onChange={(e) => setSettingsForm({ ...settingsForm, hoursWeekdays: e.target.value })}
                  className="h-11 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3.5 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-300">Sábado</label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={settingsForm.hoursSaturday}
                  onChange={(e) => setSettingsForm({ ...settingsForm, hoursSaturday: e.target.value })}
                  className="h-11 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3.5 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-300">Observação de horário</label>
                <input
                  type="text"
                  maxLength={120}
                  value={settingsForm.hoursNote}
                  onChange={(e) => setSettingsForm({ ...settingsForm, hoursNote: e.target.value })}
                  className="h-11 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3.5 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={savingSettings}
                className="min-h-[46px] rounded-lg bg-[#6CF600] px-6 py-2.5 text-sm font-bold text-[#090A0C] hover:bg-[#7EFF1F] disabled:opacity-50 cursor-pointer"
              >
                {savingSettings ? 'Salvando...' : 'Salvar Dados da Loja'}
              </button>
            </div>
          </form>
        )}

        {/* TAB 3: ACCESS & OWNERSHIP TRANSFER */}
        {activeTab === 'acessos' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left: Authorized list + Add form */}
            <div className="space-y-6 lg:col-span-7">
              <div className="rounded-xl border border-white/10 bg-[#111318] p-6">
                <h1 className="font-display text-xl font-bold text-white">Lojistas Autorizados</h1>
                <p className="mt-1 text-sm text-zinc-400">
                  Contas com permissão para editar catálogo e configurações da loja.
                </p>

                <div className="mt-5 space-y-3">
                  {!ownershipState?.transferred && (
                    <div className="rounded-lg border border-[#6CF600]/30 bg-[#6CF600]/5 p-4 text-xs">
                      <p className="font-semibold text-[#6CF600]">
                        Acesso inicial de implantação ativo
                      </p>
                      <p className="mt-1 text-zinc-300">
                        E-mail do desenvolvedor: <span className="font-mono">{BOOTSTRAP_ADMIN_EMAIL}</span>. Após entregar o site, utilize a opção &quot;Transferir Propriedade e Remover Meu Acesso&quot; ao lado para revogar este e-mail definitivamente.
                      </p>
                    </div>
                  )}

                  {admins.length === 0 ? (
                    <p className="py-4 text-sm text-zinc-400">
                      Nenhum lojista cadastrado manualmente na coleção de acessos ainda.
                    </p>
                  ) : (
                    admins.map((admin) => (
                      <div
                        key={admin.uid}
                        className="flex flex-col justify-between gap-3 rounded-lg border border-white/10 bg-[#090A0C] p-4 sm:flex-row sm:items-center"
                      >
                        <div>
                          <div className="flex items-center gap-2 text-sm font-semibold text-white">
                            <span>{admin.displayName}</span>
                            <span className="text-xs font-medium text-[#6CF600]">
                              · {admin.role === 'owner' ? 'Proprietário' : 'Administrador'}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-400">{admin.email}</p>
                          <p className="mt-1 font-mono text-xs text-zinc-500">{admin.uid}</p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleCopy(admin.uid)}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-white/15 px-2.5 py-1 text-xs text-zinc-300 hover:text-white cursor-pointer"
                          >
                            {copiedId === admin.uid ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[#6CF600]" />
                                <span>Copiado</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>Copiar UID</span>
                              </>
                            )}
                          </button>

                          {isOwner && admin.uid !== currentUser.uid && (
                            <button
                              type="button"
                              onClick={() => handleRemoveAdmin(admin.uid)}
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-red-500/30 px-2.5 py-1 text-xs text-red-300 hover:bg-red-500/10 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Revogar</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {isOwner && (
                <form
                  onSubmit={handleAddAdmin}
                  className="space-y-4 rounded-xl border border-white/10 bg-[#111318] p-6"
                >
                  <div className="flex items-center gap-2">
                    <UserPlus className="h-5 w-5 text-[#6CF600]" />
                    <h2 className="font-display text-lg font-bold text-white">
                      Autorizar Nova Conta
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-zinc-300">
                        UID do usuário (copiado da tela de acesso)
                      </label>
                      <input
                        type="text"
                        required
                        value={newAdminUid}
                        onChange={(e) => setNewAdminUid(e.target.value)}
                        placeholder="Cole aqui o UID do cliente"
                        className="h-10 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3 font-mono text-xs text-white focus:border-[#6CF600] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-zinc-300">Nome completo</label>
                      <input
                        type="text"
                        required
                        maxLength={120}
                        value={newAdminName}
                        onChange={(e) => setNewAdminName(e.target.value)}
                        placeholder="Nome do empresário"
                        className="h-10 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-zinc-300">E-mail da conta</label>
                      <input
                        type="email"
                        required
                        maxLength={160}
                        value={newAdminEmail}
                        onChange={(e) => setNewAdminEmail(e.target.value)}
                        placeholder="cliente@gmail.com"
                        className="h-10 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-zinc-300">Nível de acesso</label>
                      <select
                        value={newAdminRole}
                        onChange={(e) => setNewAdminRole(e.target.value as 'owner' | 'admin')}
                        className="h-10 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                      >
                        <option value="owner">Proprietário (controle total e acessos)</option>
                        <option value="admin">Administrador (produtos e dados da loja)</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingAdmin}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#6CF600] px-5 py-2 text-xs font-bold text-[#090A0C] hover:bg-[#7EFF1F] disabled:opacity-50 cursor-pointer"
                  >
                    {savingAdmin ? 'Autorizando...' : 'Autorizar Lojista'}
                  </button>
                </form>
              )}
            </div>

            {/* Right: Step-by-step guide + Transfer Ownership */}
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-xl border border-white/10 bg-[#111318] p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-white">
                  Passo a passo para autorizar o empresário cliente
                </h2>
                <ol className="space-y-2.5 text-xs leading-relaxed text-zinc-300">
                  <li>
                    <strong className="text-white">1.</strong> Envie ao empresário o endereço secreto desta área administrativa (<span className="font-mono text-[#6CF600]">/#gestao-loja</span>).
                  </li>
                  <li>
                    <strong className="text-white">2.</strong> Peça para ele clicar em <strong>Entrar com Google</strong> (ou usar E-mail e Senha caso já tenha sido criado no Firebase Authentication).
                  </li>
                  <li>
                    <strong className="text-white">3.</strong> Como a conta dele ainda não terá permissão, a tela exibirá automaticamente o botão <strong>Copiar UID</strong>.
                  </li>
                  <li>
                    <strong className="text-white">4.</strong> Cole o UID dele no formulário ao lado, selecione <strong>Proprietário</strong> e clique em <strong>Autorizar Lojista</strong>.
                  </li>
                  <li>
                    <strong className="text-white">5.</strong> Para login por <strong>E-mail/Senha</strong>, ative o provedor <em>E-mail/senha</em> em <em>Firebase Console → Authentication → Sign-in method</em>.
                  </li>
                </ol>
              </div>

              {isOwner && !ownershipState?.transferred && (
                <form
                  onSubmit={handleTransferOwnership}
                  className="space-y-4 rounded-xl border border-amber-500/35 bg-[#111318] p-6"
                >
                  <div className="flex items-start gap-2.5">
                    <Shield className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                    <div>
                      <h2 className="font-display text-lg font-bold text-white">
                        Transferir Propriedade e Remover Meu Acesso
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                        Ao concluir, o empresário assume como Proprietário exclusivo e o seu e-mail de desenvolvedor ({BOOTSTRAP_ADMIN_EMAIL}) perde o acesso definitivamente nas regras de segurança.
                      </p>
                    </div>
                  </div>

                  {admins.filter((a) => a.uid !== currentUser.uid).length > 0 && (
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-zinc-300">
                        Selecionar conta já autorizada (opcional)
                      </label>
                      <select
                        value={transferTargetUid}
                        onChange={(e) => {
                          const found = admins.find((a) => a.uid === e.target.value);
                          setTransferTargetUid(e.target.value);
                          if (found) {
                            setTransferTargetEmail(found.email);
                            setTransferTargetName(found.displayName);
                          }
                        }}
                        className="h-10 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                      >
                        <option value="">Selecionar ou preencher abaixo...</option>
                        {admins
                          .filter((a) => a.uid !== currentUser.uid)
                          .map((a) => (
                            <option key={a.uid} value={a.uid}>
                              {a.displayName} ({a.email})
                            </option>
                          ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-300">
                      UID do novo Proprietário *
                    </label>
                    <input
                      type="text"
                      required
                      value={transferTargetUid}
                      onChange={(e) => setTransferTargetUid(e.target.value)}
                      placeholder="UID do empresário cliente"
                      className="h-10 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3 font-mono text-xs text-white focus:border-[#6CF600] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-zinc-300">Nome *</label>
                      <input
                        type="text"
                        required
                        value={transferTargetName}
                        onChange={(e) => setTransferTargetName(e.target.value)}
                        className="h-10 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-zinc-300">E-mail *</label>
                      <input
                        type="email"
                        required
                        value={transferTargetEmail}
                        onChange={(e) => setTransferTargetEmail(e.target.value)}
                        className="h-10 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-300">
                      Digite <span className="font-mono text-amber-300">TRANSFERIR</span> para confirmar
                    </label>
                    <input
                      type="text"
                      required
                      value={transferConfirmText}
                      onChange={(e) => setTransferConfirmText(e.target.value)}
                      placeholder="TRANSFERIR"
                      className="h-10 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3 font-mono text-sm text-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={transferring}
                    className="min-h-[44px] w-full rounded-lg bg-amber-400 px-4 py-2.5 text-xs font-bold text-[#090A0C] hover:bg-amber-300 disabled:opacity-50 cursor-pointer"
                  >
                    {transferring
                      ? 'Transferindo propriedade...'
                      : 'Transferir Propriedade e Remover Meu Acesso'}
                  </button>
                </form>
              )}

              {ownershipState?.transferred && (
                <div className="rounded-xl border border-[#6CF600]/30 bg-[#111318] p-5 text-xs text-zinc-300">
                  <p className="font-semibold text-[#6CF600]">Propriedade transferida</p>
                  <p className="mt-1">
                    A loja pertence exclusivamente aos proprietários listados em Acessos. O acesso inicial de implantação foi revogado definitivamente.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
