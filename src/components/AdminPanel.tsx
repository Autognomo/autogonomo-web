import React, { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard, Package, ShoppingCart, Truck, Users, Settings,
  Plus, Edit, Trash2, CheckCircle, XCircle, Loader2, TrendingUp,
  DollarSign, Navigation, Share2, ChevronUp, ChevronDown, Store,
  Bell, FileSpreadsheet, X, Save, Eye, EyeOff, RefreshCw
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { supabase } from '../lib/supabase';

// ─────────────────────────────────────────────
// TIPOS
// ─────────────────────────────────────────────
interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  provider: string;
  image: string;
  gallery: string[];
  description: string;
  observations: string;
  tags: string[];
  is_active: boolean;
}

interface Order {
  id: string;
  user_name: string;
  total: number;
  status: string;
  assigned_to?: string;
  buyer_id?: string;
  created_at: string;
}

interface ServiceRequest {
  id: string;
  user_name: string;
  type: string;
  description: string;
  status: string;
  priority: string;
  date: string;
}

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  specialty?: string;
  is_available: boolean;
}

interface Supermarket {
  id: string;
  name: string;
  color: string;
  logo_url?: string;
  is_active: boolean;
}

interface Label {
  id: string;
  name: string;
  color: string;
  is_active: boolean;
}

interface Route {
  id: string;
  day: string;
  route: string;
  destinations: string[];
  is_active: boolean;
}

interface PopupConfig {
  id: string;
  title: string;
  description: string;
  image: string;
  link: string;
  price?: number;
  is_active: boolean;
  target_page: string;
  display_time: number;
}

interface HomeSettings {
  id?: string;
  show_hero: boolean;
  show_carousel: boolean;
  show_offer_of_week: boolean;
  show_how_it_works: boolean;
  show_services: boolean;
  show_weekly_routes: boolean;
  delivery_base_fee: number;
  delivery_km_fee: number;
  show_tax: boolean;
  tax_percentage: number;
  confirmation_message: string;
  confirmation_image: string;
  offer_product_id?: string;
  section_order: string[];
}

// ─────────────────────────────────────────────
// UTILIDADES
// ─────────────────────────────────────────────
const cn = (...classes: (string | boolean | undefined)[]) =>
  classes.filter(Boolean).join(' ');

const Toast = ({ msg, type, onClose }: { msg: string; type: 'ok' | 'err'; onClose: () => void }) => (
  <div className={`fixed top-6 right-6 z-[9999] flex items-center gap-3 px-5 py-3 rounded-2xl shadow-lg font-bold text-sm transition-all ${type === 'ok' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'}`}>
    {type === 'ok' ? <CheckCircle size={18} /> : <XCircle size={18} />}
    {msg}
    <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100"><X size={16} /></button>
  </div>
);

// ─────────────────────────────────────────────
// ESTADO VACÍO DEL FORMULARIO
// ─────────────────────────────────────────────
const emptyProduct: Omit<Product, 'id'> & { id: string } = {
  id: '',
  name: '',
  price: 0,
  category: '',
  provider: '',
  image: '',
  gallery: [],
  description: '',
  observations: '',
  tags: [],
  is_active: true,
};

// ─────────────────────────────────────────────
// COMPONENTE PRINCIPAL
// ─────────────────────────────────────────────
export const AdminPanel = () => {
  type Tab = 'dashboard' | 'products' | 'orders' | 'requests' | 'users'
    | 'home-settings' | 'labels' | 'routes' | 'supermarkets'
    | 'popups' | 'staff' | 'delivery-settings';

  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [loading, setLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'ok' | 'err' } | null>(null);

  // Datos
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [supermarkets, setSupermarkets] = useState<Supermarket[]>([]);
  const [labels, setLabels] = useState<Label[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [popups, setPopups] = useState<PopupConfig[]>([]);
  const [homeSettings, setHomeSettings] = useState<HomeSettings>({
    show_hero: true,
    show_carousel: true,
    show_offer_of_week: true,
    show_how_it_works: true,
    show_services: true,
    show_weekly_routes: true,
    delivery_base_fee: 7,
    delivery_km_fee: 0.5,
    show_tax: false,
    tax_percentage: 21,
    confirmation_message: '¡Gracias por tu pedido! Nos pondremos en contacto enseguida.',
    confirmation_image: '',
    section_order: ['hero', 'carousel', 'offer', 'routes', 'howItWorks', 'services'],
  });

  // UI estados
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState({ ...emptyProduct });
  const [galleryInput, setGalleryInput] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [showMassUpload, setShowMassUpload] = useState(false);
  const [massUploadText, setMassUploadText] = useState('');
  const [editingPopup, setEditingPopup] = useState<PopupConfig | null>(null);
  const [showRouteForm, setShowRouteForm] = useState(false);
  const [editingRoute, setEditingRoute] = useState<Route | null>(null);
  const [routeDestInput, setRouteDestInput] = useState('');
  const [supForm, setSupForm] = useState({ name: '', color: '#00A59C', logo_url: '' });
  const [labelForm, setLabelForm] = useState({ name: '', color: '#10b981' });
  const [newStaffForm, setNewStaffForm] = useState({ name: '', email: '', role: 'delivery', specialty: '', phone: '' });
  const [showStaffForm, setShowStaffForm] = useState(false);

  // ──────────────────────────────────────────
  // TOAST
  // ──────────────────────────────────────────
  const notify = useCallback((msg: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  // ──────────────────────────────────────────
  // CARGA DE DATOS
  // ──────────────────────────────────────────
  const loadTab = useCallback(async (tab: Tab) => {
    setLoading(true);
    try {
      if (tab === 'products' || tab === 'dashboard') {
        const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false });
        if (error) throw error;
        setProducts((data || []).map((p: any) => ({
          ...p,
          gallery: Array.isArray(p.gallery) ? p.gallery : [],
          tags: Array.isArray(p.tags) ? p.tags : [],
          is_active: p.is_active ?? true,
        })));
      }
      if (tab === 'orders' || tab === 'dashboard') {
        const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
        if (error) throw error;
        setOrders(data || []);
      }
      if (tab === 'requests' || tab === 'dashboard') {
        const { data, error } = await supabase.from('requests').select('*').order('created_at', { ascending: false });
        if (error) throw error;
        setRequests(data || []);
      }
      if (tab === 'users' || tab === 'staff' || tab === 'dashboard') {
        const { data, error } = await supabase.from('users').select('*');
        if (error) throw error;
        setUsers(data || []);
      }
      if (tab === 'supermarkets' || tab === 'products') {
        const { data, error } = await supabase.from('supermarkets').select('*');
        if (error) throw error;
        setSupermarkets(data || []);
      }
      if (tab === 'labels') {
        const { data, error } = await supabase.from('labels').select('*');
        if (error) throw error;
        setLabels(data || []);
      }
      if (tab === 'routes') {
        const { data, error } = await supabase.from('routes').select('*');
        if (error) throw error;
        setRoutes((data || []).map((r: any) => ({
          ...r,
          destinations: Array.isArray(r.destinations) ? r.destinations : [],
        })));
      }
      if (tab === 'popups') {
        const { data, error } = await supabase.from('popups').select('*');
        if (error) throw error;
        setPopups(data || []);
      }
      if (tab === 'home-settings' || tab === 'delivery-settings') {
        const { data, error } = await supabase.from('settings').select('*').eq('id', 'home').maybeSingle();
        if (!error && data) setHomeSettings(data as HomeSettings);
      }
    } catch (err: any) {
      notify('Error al cargar datos: ' + err.message, 'err');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadTab(activeTab);
    // Cargar supermercados siempre (necesarios en formulario de productos)
    supabase.from('supermarkets').select('*').then(({ data }) => {
      if (data) setSupermarkets(data);
    });
    supabase.from('labels').select('*').then(({ data }) => {
      if (data) setLabels(data);
    });
  }, [activeTab]);

  // ──────────────────────────────────────────
  // PRODUCTOS — GUARDAR (crear o editar)
  // ──────────────────────────────────────────
  const handleSaveProduct = async () => {
    if (!editingProduct.name.trim()) { notify('El nombre es obligatorio', 'err'); return; }
    if (!editingProduct.price || editingProduct.price <= 0) { notify('El precio debe ser mayor que 0', 'err'); return; }

    setIsSaving(true);
    try {
      const payload = {
        name: editingProduct.name.trim(),
        price: Number(editingProduct.price),
        category: editingProduct.category.trim(),
        provider: editingProduct.provider,
        image: editingProduct.image.trim(),
        gallery: editingProduct.gallery.filter(Boolean),
        description: editingProduct.description.trim(),
        observations: editingProduct.observations.trim(),
        tags: editingProduct.tags.filter(Boolean),
        is_active: editingProduct.is_active,
      };

      if (editingProduct.id) {
        // EDITAR existente
        const { error } = await supabase
          .from('products')
          .update({ ...payload, updated_at: new Date().toISOString() })
          .eq('id', editingProduct.id);
        if (error) throw error;
        setProducts(prev => prev.map(p => p.id === editingProduct.id ? { ...p, ...payload } : p));
        notify('Producto actualizado correctamente');
      } else {
        // CREAR nuevo
        const { data, error } = await supabase
          .from('products')
          .insert({ ...payload, created_at: new Date().toISOString() })
          .select()
          .single();
        if (error) throw error;
        setProducts(prev => [data as Product, ...prev]);
        notify('Producto creado correctamente');
      }

      setShowProductForm(false);
      setEditingProduct({ ...emptyProduct });
      setGalleryInput('');
      setTagInput('');
    } catch (err: any) {
      notify('Error al guardar: ' + err.message, 'err');
    } finally {
      setIsSaving(false);
    }
  };

  // ──────────────────────────────────────────
  // PRODUCTOS — ELIMINAR
  // ──────────────────────────────────────────
  const handleDeleteProduct = async (id: string) => {
    if (!confirm('¿Eliminar este producto?')) return;
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) { notify('Error al eliminar: ' + error.message, 'err'); return; }
    setProducts(prev => prev.filter(p => p.id !== id));
    notify('Producto eliminado');
  };

  const handleDeleteSelected = async () => {
    if (!selectedProducts.length) return;
    if (!confirm(`¿Eliminar ${selectedProducts.length} productos?`)) return;
    const { error } = await supabase.from('products').delete().in('id', selectedProducts);
    if (error) { notify('Error: ' + error.message, 'err'); return; }
    setProducts(prev => prev.filter(p => !selectedProducts.includes(p.id)));
    setSelectedProducts([]);
    notify(`${selectedProducts.length} productos eliminados`);
  };

  // ──────────────────────────────────────────
  // PRODUCTOS — TOGGLE ACTIVO
  // ──────────────────────────────────────────
  const toggleProductActive = async (id: string, current: boolean) => {
    const { error } = await supabase.from('products').update({ is_active: !current }).eq('id', id);
    if (error) { notify('Error', 'err'); return; }
    setProducts(prev => prev.map(p => p.id === id ? { ...p, is_active: !current } : p));
  };

  // ──────────────────────────────────────────
  // PRODUCTOS — IMPORTAR EXCEL
  // ──────────────────────────────────────────
  const handleExcelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsSaving(true);
    try {
      const reader = new FileReader();
      reader.onload = async (evt) => {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const data = XLSX.utils.sheet_to_json(ws) as any[];

        const rows = data.map(item => ({
          name: item.name || item.nombre || 'Sin nombre',
          price: parseFloat(item.price || item.precio) || 0,
          category: item.category || item.categoria || 'General',
          provider: item.provider || item.supermercado || '',
          image: item.image || item.imagen || '',
          gallery: item.gallery ? String(item.gallery).split(',').map((s: string) => s.trim()) : [],
          description: item.description || item.descripcion || '',
          observations: item.observations || item.observaciones || '',
          tags: item.tags ? String(item.tags).split(',').map((s: string) => s.trim()) : [],
          is_active: true,
          created_at: new Date().toISOString(),
        }));

        const { data: inserted, error } = await supabase.from('products').insert(rows).select();
        if (error) throw error;
        setProducts(prev => [...(inserted as Product[]), ...prev]);
        notify(`${rows.length} productos importados desde Excel`);
        setShowMassUpload(false);
      };
      reader.readAsBinaryString(file);
    } catch (err: any) {
      notify('Error al importar Excel: ' + err.message, 'err');
    } finally {
      setIsSaving(false);
      e.target.value = '';
    }
  };

  // ──────────────────────────────────────────
  // PRODUCTOS — IMPORTAR JSON
  // ──────────────────────────────────────────
  const handleMassUploadJSON = async () => {
    try {
      const data = JSON.parse(massUploadText);
      if (!Array.isArray(data)) throw new Error('Debe ser un array JSON');
      setIsSaving(true);
      const rows = data.map((item: any) => ({
        ...item,
        gallery: Array.isArray(item.gallery) ? item.gallery : [],
        tags: Array.isArray(item.tags) ? item.tags : [],
        is_active: item.is_active ?? true,
        created_at: new Date().toISOString(),
      }));
      const { data: inserted, error } = await supabase.from('products').insert(rows).select();
      if (error) throw error;
      setProducts(prev => [...(inserted as Product[]), ...prev]);
      notify(`${rows.length} productos importados`);
      setMassUploadText('');
      setShowMassUpload(false);
    } catch (err: any) {
      notify('Error en JSON: ' + err.message, 'err');
    } finally {
      setIsSaving(false);
    }
  };

  // ──────────────────────────────────────────
  // PEDIDOS — ACTUALIZAR ESTADO
  // ──────────────────────────────────────────
  const updateOrderStatus = async (id: string, status: string) => {
    const { error } = await supabase.from('orders').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
    if (error) { notify('Error al actualizar pedido', 'err'); return; }
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
  };

  const updateOrderAssignment = async (id: string, field: 'assigned_to' | 'buyer_id', value: string) => {
    const { error } = await supabase.from('orders').update({ [field]: value || null }).eq('id', id);
    if (error) { notify('Error al asignar', 'err'); return; }
    setOrders(prev => prev.map(o => o.id === id ? { ...o, [field]: value } : o));
  };

  // ──────────────────────────────────────────
  // RECADOS — ACTUALIZAR ESTADO
  // ──────────────────────────────────────────
  const updateRequestStatus = async (id: string, status: string) => {
    const { error } = await supabase.from('requests').update({ status }).eq('id', id);
    if (error) { notify('Error', 'err'); return; }
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    notify('Recado actualizado');
  };

  const deleteRequest = async (id: string) => {
    if (!confirm('¿Eliminar este recado?')) return;
    const { error } = await supabase.from('requests').delete().eq('id', id);
    if (error) { notify('Error', 'err'); return; }
    setRequests(prev => prev.filter(r => r.id !== id));
    notify('Recado eliminado');
  };

  // ──────────────────────────────────────────
  // SUPERMERCADOS — CRUD
  // ──────────────────────────────────────────
  const handleCreateSupermarket = async () => {
    if (!supForm.name.trim()) { notify('Nombre obligatorio', 'err'); return; }
    const { data, error } = await supabase
      .from('supermarkets')
      .insert({ name: supForm.name.trim(), color: supForm.color, logo_url: supForm.logo_url || null, is_active: true })
      .select().single();
    if (error) { notify('Error: ' + error.message, 'err'); return; }
    setSupermarkets(prev => [...prev, data as Supermarket]);
    setSupForm({ name: '', color: '#00A59C', logo_url: '' });
    notify('Supermercado creado');
  };

  const handleDeleteSupermarket = async (id: string) => {
    if (!confirm('¿Eliminar supermercado?')) return;
    const { error } = await supabase.from('supermarkets').delete().eq('id', id);
    if (error) { notify('Error: ' + error.message, 'err'); return; }
    setSupermarkets(prev => prev.filter(s => s.id !== id));
    notify('Supermercado eliminado');
  };

  // ──────────────────────────────────────────
  // ETIQUETAS — CRUD
  // ──────────────────────────────────────────
  const handleCreateLabel = async () => {
    if (!labelForm.name.trim()) { notify('Nombre obligatorio', 'err'); return; }
    const { data, error } = await supabase
      .from('labels')
      .insert({ name: labelForm.name.trim(), color: labelForm.color, is_active: true })
      .select().single();
    if (error) { notify('Error: ' + error.message, 'err'); return; }
    setLabels(prev => [...prev, data as Label]);
    setLabelForm({ name: '', color: '#10b981' });
    notify('Etiqueta creada');
  };

  const handleDeleteLabel = async (id: string) => {
    if (!confirm('¿Eliminar esta etiqueta?')) return;
    const { error } = await supabase.from('labels').delete().eq('id', id);
    if (error) { notify('Error', 'err'); return; }
    setLabels(prev => prev.filter(l => l.id !== id));
    notify('Etiqueta eliminada');
  };

  // ──────────────────────────────────────────
  // RUTAS — CRUD
  // ──────────────────────────────────────────
  const handleSaveRoute = async () => {
    if (!editingRoute) return;
    if (!editingRoute.day || !editingRoute.route) { notify('Día y nombre de ruta son obligatorios', 'err'); return; }
    setIsSaving(true);
    try {
      const payload = {
        day: editingRoute.day,
        route: editingRoute.route,
        destinations: editingRoute.destinations,
        is_active: editingRoute.is_active ?? true,
      };
      if (editingRoute.id) {
        const { error } = await supabase.from('routes').update(payload).eq('id', editingRoute.id);
        if (error) throw error;
        setRoutes(prev => prev.map(r => r.id === editingRoute.id ? { ...r, ...payload } : r));
        notify('Ruta actualizada');
      } else {
        const { data, error } = await supabase.from('routes').insert(payload).select().single();
        if (error) throw error;
        setRoutes(prev => [...prev, data as Route]);
        notify('Ruta creada');
      }
      setShowRouteForm(false);
      setEditingRoute(null);
    } catch (err: any) {
      notify('Error: ' + err.message, 'err');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteRoute = async (id: string) => {
    if (!confirm('¿Eliminar esta ruta?')) return;
    const { error } = await supabase.from('routes').delete().eq('id', id);
    if (error) { notify('Error', 'err'); return; }
    setRoutes(prev => prev.filter(r => r.id !== id));
    notify('Ruta eliminada');
  };

  // ──────────────────────────────────────────
  // POPUPS — CRUD
  // ──────────────────────────────────────────
  const handleSavePopup = async () => {
    if (!editingPopup) return;
    setIsSaving(true);
    try {
      const payload = {
        title: editingPopup.title,
        description: editingPopup.description,
        image: editingPopup.image,
        link: editingPopup.link,
        price: editingPopup.price || null,
        is_active: editingPopup.is_active,
        target_page: editingPopup.target_page,
        display_time: editingPopup.display_time,
      };
      if (editingPopup.id) {
        const { error } = await supabase.from('popups').update(payload).eq('id', editingPopup.id);
        if (error) throw error;
        setPopups(prev => prev.map(p => p.id === editingPopup.id ? { ...p, ...payload } : p));
        notify('Popup actualizado');
      } else {
        const { data, error } = await supabase.from('popups').insert({ ...payload, created_at: new Date().toISOString() }).select().single();
        if (error) throw error;
        setPopups(prev => [...prev, data as PopupConfig]);
        notify('Popup creado');
      }
      setEditingPopup(null);
    } catch (err: any) {
      notify('Error: ' + err.message, 'err');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeletePopup = async (id: string) => {
    if (!confirm('¿Eliminar este popup?')) return;
    const { error } = await supabase.from('popups').delete().eq('id', id);
    if (error) { notify('Error', 'err'); return; }
    setPopups(prev => prev.filter(p => p.id !== id));
    notify('Popup eliminado');
  };

  // ──────────────────────────────────────────
  // CONFIGURACIÓN DE INICIO — GUARDAR
  // ──────────────────────────────────────────
  const saveHomeSettings = async () => {
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('settings')
        .upsert({ id: 'home', ...homeSettings, updated_at: new Date().toISOString() });
      if (error) throw error;
      notify('Configuración guardada');
    } catch (err: any) {
      notify('Error al guardar: ' + err.message, 'err');
    } finally {
      setIsSaving(false);
    }
  };

  // ──────────────────────────────────────────
  // PERSONAL — CREAR
  // ──────────────────────────────────────────
  const handleCreateStaff = async () => {
    if (!newStaffForm.name || !newStaffForm.email) { notify('Nombre y email son obligatorios', 'err'); return; }
    setIsSaving(true);
    try {
      const { data, error } = await supabase
        .from('users')
        .insert({
          name: newStaffForm.name,
          email: newStaffForm.email,
          role: newStaffForm.role,
          specialty: newStaffForm.specialty || null,
          phone: newStaffForm.phone || null,
          is_available: true,
          created_at: new Date().toISOString(),
        })
        .select().single();
      if (error) throw error;
      setUsers(prev => [...prev, data as UserProfile]);
      setNewStaffForm({ name: '', email: '', role: 'delivery', specialty: '', phone: '' });
      setShowStaffForm(false);
      notify('Personal creado. Debe registrarse con ese email para acceder.');
    } catch (err: any) {
      notify('Error: ' + err.message, 'err');
    } finally {
      setIsSaving(false);
    }
  };

  // ──────────────────────────────────────────
  // MENÚ LATERAL
  // ──────────────────────────────────────────
  const menuItems: { id: Tab; label: string; icon: any }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Productos', icon: Package },
    { id: 'supermarkets', label: 'Supermercados', icon: Store },
    { id: 'orders', label: 'Pedidos', icon: ShoppingCart },
    { id: 'requests', label: 'Recados', icon: Truck },
    { id: 'routes', label: 'Rutas', icon: Navigation },
    { id: 'users', label: 'Usuarios', icon: Users },
    { id: 'staff', label: 'Personal', icon: Users },
    { id: 'popups', label: 'Popups', icon: Bell },
    { id: 'delivery-settings', label: 'Tarifas', icon: DollarSign },
    { id: 'home-settings', label: 'Inicio', icon: Settings },
    { id: 'labels', label: 'Etiquetas', icon: TrendingUp },
  ];

  // ──────────────────────────────────────────
  // ESTADÍSTICAS DASHBOARD
  // ──────────────────────────────────────────
  const stats = {
    ingresos: orders.reduce((acc, o) => acc + (Number(o.total) || 0), 0),
    pedidosActivos: orders.filter(o => !['delivered', 'cancelled'].includes(o.status)).length,
    recadosPendientes: requests.filter(r => r.status === 'pending').length,
    totalClientes: users.filter(u => u.role === 'client' || !u.role).length,
  };

  // ──────────────────────────────────────────
  // RENDER
  // ──────────────────────────────────────────
  return (
    <div className="pt-24 min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* ── SIDEBAR ── */}
      <aside className="w-full lg:w-64 bg-white border-r border-slate-100 p-6 flex flex-col gap-1">
        <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 px-2">Administración</h2>
        {menuItems.map(item => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              'flex items-center gap-3 p-3 rounded-2xl font-bold text-sm transition-all',
              activeTab === item.id
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            )}
          >
            <item.icon size={18} />
            {item.label}
          </button>
        ))}
      </aside>

      {/* ── CONTENIDO PRINCIPAL ── */}
      <main className="flex-1 p-6 lg:p-8 overflow-x-hidden">
        {loading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="animate-spin text-emerald-600" size={40} />
          </div>
        )}

        {!loading && (
          <>
            {/* ═══ DASHBOARD ═══ */}
            {activeTab === 'dashboard' && (
              <div className="space-y-8">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
                  <button onClick={() => loadTab('dashboard')} className="flex items-center gap-2 text-slate-500 hover:text-slate-900 text-sm font-bold">
                    <RefreshCw size={16} /> Actualizar
                  </button>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Ingresos totales', value: `${stats.ingresos.toFixed(2)}€`, icon: DollarSign, color: 'text-emerald-600 bg-emerald-50' },
                    { label: 'Pedidos activos', value: stats.pedidosActivos, icon: ShoppingCart, color: 'text-blue-600 bg-blue-50' },
                    { label: 'Recados pendientes', value: stats.recadosPendientes, icon: Truck, color: 'text-amber-600 bg-amber-50' },
                    { label: 'Clientes totales', value: users.length, icon: Users, color: 'text-purple-600 bg-purple-50' },
                  ].map((s, i) => (
                    <div key={i} className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${s.color}`}>
                        <s.icon size={20} />
                      </div>
                      <p className="text-slate-500 text-sm">{s.label}</p>
                      <h3 className="text-3xl font-black text-slate-900">{s.value}</h3>
                    </div>
                  ))}
                </div>
                <div className="grid lg:grid-cols-2 gap-6">
                  <div className="bg-white p-6 rounded-[2rem] border border-slate-100">
                    <h3 className="font-bold text-slate-900 mb-4">Últimos pedidos</h3>
                    {orders.slice(0, 5).map(o => (
                      <div key={o.id} className="flex justify-between items-center py-3 border-b border-slate-50 last:border-0">
                        <div>
                          <p className="font-bold text-slate-900 text-sm">{o.user_name || '—'}</p>
                          <p className="text-xs text-slate-500">{o.status}</p>
                        </div>
                        <span className="font-bold text-slate-900">{Number(o.total).toFixed(2)}€</span>
                      </div>
                    ))}
                  </div>
                  <div className="bg-white p-6 rounded-[2rem] border border-slate-100">
                    <h3 className="font-bold text-slate-900 mb-4">Recados urgentes</h3>
                    {requests.filter(r => r.priority === 'high' && r.status === 'pending').slice(0, 5).map(r => (
                      <div key={r.id} className="flex justify-between items-center py-3 border-b border-slate-50 last:border-0">
                        <div>
                          <p className="font-bold text-slate-900 text-sm">{r.user_name}</p>
                          <p className="text-xs text-slate-500">{r.type}</p>
                        </div>
                        <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-lg">Urgente</span>
                      </div>
                    ))}
                    {requests.filter(r => r.priority === 'high' && r.status === 'pending').length === 0 && (
                      <p className="text-slate-400 text-sm py-4 text-center">Sin recados urgentes</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ═══ PRODUCTOS ═══ */}
            {activeTab === 'products' && (
              <div className="space-y-6">
                <div className="flex flex-wrap justify-between items-center gap-4">
                  <h2 className="text-2xl font-bold text-slate-900">Gestión de Productos ({products.length})</h2>
                  <div className="flex flex-wrap gap-3">
                    {selectedProducts.length > 0 && (
                      <button onClick={handleDeleteSelected} className="flex items-center gap-2 bg-red-100 text-red-700 px-5 py-2.5 rounded-2xl font-bold text-sm hover:bg-red-200 transition-all">
                        <Trash2 size={16} /> Eliminar ({selectedProducts.length})
                      </button>
                    )}
                    <button onClick={() => setShowMassUpload(!showMassUpload)} className="flex items-center gap-2 bg-slate-100 text-slate-700 px-5 py-2.5 rounded-2xl font-bold text-sm hover:bg-slate-200 transition-all">
                      <FileSpreadsheet size={16} /> Subida Masiva
                    </button>
                    <button
                      onClick={() => { setEditingProduct({ ...emptyProduct }); setGalleryInput(''); setTagInput(''); setShowProductForm(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                      className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-2xl font-bold text-sm hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20"
                    >
                      <Plus size={16} /> Nuevo Producto
                    </button>
                  </div>
                </div>

                {/* FORMULARIO PRODUCTO */}
                {showProductForm && (
                  <div className="bg-white p-8 rounded-[2.5rem] border border-emerald-200 shadow-xl space-y-8">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xl font-bold text-slate-900">{editingProduct.id ? 'Editar Producto' : 'Nuevo Producto'}</h3>
                      <button onClick={() => { setShowProductForm(false); setEditingProduct({ ...emptyProduct }); }} className="text-slate-400 hover:text-red-500 transition-colors"><X size={22} /></button>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                      {/* COL IZQUIERDA */}
                      <div className="space-y-5">
                        <div>
                          <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-2">Nombre del producto *</label>
                          <input
                            type="text"
                            value={editingProduct.name}
                            onChange={e => setEditingProduct(p => ({ ...p, name: e.target.value }))}
                            className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                            placeholder="Ej: Leche entera President 1L"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-2">Precio (€) *</label>
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={editingProduct.price || ''}
                              onChange={e => setEditingProduct(p => ({ ...p, price: parseFloat(e.target.value) || 0 }))}
                              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                              placeholder="1.29"
                            />
                          </div>
                          <div>
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-2">Categoría</label>
                            <input
                              type="text"
                              value={editingProduct.category}
                              onChange={e => setEditingProduct(p => ({ ...p, category: e.target.value }))}
                              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                              placeholder="Ej: Lácteos"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-2">Supermercado / Proveedor</label>
                          <select
                            value={editingProduct.provider}
                            onChange={e => setEditingProduct(p => ({ ...p, provider: e.target.value }))}
                            className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all font-bold text-slate-700"
                          >
                            <option value="">Seleccionar proveedor...</option>
                            {supermarkets.map(s => (
                              <option key={s.id} value={s.id}>{s.name}</option>
                            ))}
                          </select>
                          {supermarkets.length === 0 && (
                            <p className="text-xs text-amber-600 mt-1">⚠ No hay supermercados. Crea uno primero en la sección Supermercados.</p>
                          )}
                        </div>

                        <div>
                          <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-2">Descripción</label>
                          <textarea
                            value={editingProduct.description}
                            onChange={e => setEditingProduct(p => ({ ...p, description: e.target.value }))}
                            rows={3}
                            className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all resize-none"
                            placeholder="Descripción del producto..."
                          />
                        </div>

                        <div>
                          <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-2">Observaciones / Detalles</label>
                          <textarea
                            value={editingProduct.observations}
                            onChange={e => setEditingProduct(p => ({ ...p, observations: e.target.value }))}
                            rows={2}
                            className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all resize-none"
                            placeholder="Alergenos, modo de uso..."
                          />
                        </div>

                        {/* ETIQUETAS */}
                        <div>
                          <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-2">Etiquetas</label>
                          <div className="flex gap-2">
                            <select
                              value={tagInput}
                              onChange={e => setTagInput(e.target.value)}
                              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-sm"
                            >
                              <option value="">Seleccionar etiqueta...</option>
                              {labels.filter(l => !editingProduct.tags.includes(l.name)).map(l => (
                                <option key={l.id} value={l.name}>{l.name}</option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => {
                                if (tagInput && !editingProduct.tags.includes(tagInput)) {
                                  setEditingProduct(p => ({ ...p, tags: [...p.tags, tagInput] }));
                                  setTagInput('');
                                }
                              }}
                              className="px-4 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-all"
                            >
                              <Plus size={16} />
                            </button>
                          </div>
                          {editingProduct.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-2">
                              {editingProduct.tags.map(tag => (
                                <span key={tag} className="flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold">
                                  {tag}
                                  <button onClick={() => setEditingProduct(p => ({ ...p, tags: p.tags.filter(t => t !== tag) }))} className="hover:text-red-500 ml-0.5">×</button>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <label className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100 cursor-pointer hover:bg-slate-100 transition-colors">
                          <span className="font-bold text-slate-700">Producto activo</span>
                          <input
                            type="checkbox"
                            checked={editingProduct.is_active}
                            onChange={e => setEditingProduct(p => ({ ...p, is_active: e.target.checked }))}
                            className="w-6 h-6 accent-emerald-600"
                          />
                        </label>
                      </div>

                      {/* COL DERECHA — IMÁGENES */}
                      <div className="space-y-6">
                        <div>
                          <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-2">Foto Principal</label>
                          <input
                            type="url"
                            value={editingProduct.image}
                            onChange={e => setEditingProduct(p => ({ ...p, image: e.target.value }))}
                            className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm"
                            placeholder="https://... (URL de la imagen)"
                          />
                          {editingProduct.image ? (
                            <div className="relative group mt-2">
                              <img
                                src={editingProduct.image}
                                className="w-full h-48 object-cover rounded-2xl border border-slate-100"
                                referrerPolicy="no-referrer"
                                onError={e => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&h=300&fit=crop'; }}
                              />
                              <button
                                onClick={() => setEditingProduct(p => ({ ...p, image: '' }))}
                                className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          ) : (
                            <div className="w-full h-48 mt-2 rounded-2xl border-2 border-dashed border-slate-200 flex items-center justify-center bg-slate-50">
                              <div className="text-center">
                                <Package size={32} className="text-slate-300 mx-auto mb-2" />
                                <p className="text-xs text-slate-400 font-bold">Sin imagen principal</p>
                              </div>
                            </div>
                          )}
                        </div>

                        <div>
                          <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-2">Fotos Secundarias (Galería)</label>
                          <div className="flex gap-2">
                            <input
                              type="url"
                              value={galleryInput}
                              onChange={e => setGalleryInput(e.target.value)}
                              onKeyDown={e => {
                                if (e.key === 'Enter' && galleryInput.trim()) {
                                  setEditingProduct(p => ({ ...p, gallery: [...p.gallery, galleryInput.trim()] }));
                                  setGalleryInput('');
                                }
                              }}
                              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-sm"
                              placeholder="URL de imagen secundaria..."
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (galleryInput.trim()) {
                                  setEditingProduct(p => ({ ...p, gallery: [...p.gallery, galleryInput.trim()] }));
                                  setGalleryInput('');
                                }
                              }}
                              className="px-4 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all"
                            >
                              <Plus size={16} />
                            </button>
                          </div>
                          <p className="text-xs text-slate-400 mt-1">Pega la URL y pulsa + o Enter para añadir</p>

                          {editingProduct.gallery.length > 0 ? (
                            <div className="grid grid-cols-3 gap-2 mt-3">
                              {editingProduct.gallery.map((url, i) => (
                                <div key={i} className="relative group">
                                  <img
                                    src={url}
                                    className="w-full h-20 object-cover rounded-xl border border-slate-100"
                                    referrerPolicy="no-referrer"
                                    onError={e => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=100&h=100&fit=crop'; }}
                                  />
                                  <button
                                    onClick={() => setEditingProduct(p => ({ ...p, gallery: p.gallery.filter((_, idx) => idx !== i) }))}
                                    className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                                  >
                                    <Trash2 size={10} />
                                  </button>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="w-full h-20 mt-3 rounded-2xl border-2 border-dashed border-slate-200 flex items-center justify-center bg-slate-50">
                              <p className="text-xs text-slate-400 font-bold">Sin fotos secundarias</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-4 pt-4 border-t border-slate-100">
                      <button onClick={() => { setShowProductForm(false); setEditingProduct({ ...emptyProduct }); }} className="px-6 py-3 text-slate-500 font-bold hover:text-slate-900 transition-colors">
                        Cancelar
                      </button>
                      <button
                        onClick={handleSaveProduct}
                        disabled={isSaving}
                        className="bg-emerald-600 text-white px-10 py-3 rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 disabled:opacity-50 flex items-center gap-2"
                      >
                        {isSaving ? <><Loader2 size={18} className="animate-spin" /> Guardando...</> : <><Save size={18} /> {editingProduct.id ? 'Actualizar' : 'Crear Producto'}</>}
                      </button>
                    </div>
                  </div>
                )}

                {/* SUBIDA MASIVA */}
                {showMassUpload && (
                  <div className="bg-white p-8 rounded-[2.5rem] border-2 border-dashed border-emerald-200">
                    <div className="grid md:grid-cols-2 gap-8">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900 mb-3">Importar desde Excel (.xlsx)</h3>
                        <p className="text-slate-500 text-sm mb-4">
                          Columnas: <code className="bg-slate-100 px-1 rounded text-xs">name, price, category, provider, image, gallery, description, observations</code>
                        </p>
                        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-200 border-dashed rounded-2xl cursor-pointer bg-slate-50 hover:bg-slate-100 transition-all">
                          <FileSpreadsheet className="w-8 h-8 mb-2 text-slate-400" />
                          <p className="text-sm text-slate-500 font-bold">Haz clic para subir Excel</p>
                          <input type="file" className="hidden" accept=".xlsx,.xls" onChange={handleExcelUpload} />
                        </label>
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-900 mb-3">Importar desde JSON</h3>
                        <p className="text-slate-500 text-sm mb-2">Pega un array de objetos JSON con los mismos campos.</p>
                        <textarea
                          value={massUploadText}
                          onChange={e => setMassUploadText(e.target.value)}
                          className="w-full h-24 p-3 rounded-2xl bg-slate-50 border border-slate-200 font-mono text-xs mb-3 outline-none"
                          placeholder='[{"name":"Producto 1","price":1.99,"category":"General",...}]'
                        />
                        <div className="flex justify-end gap-3">
                          <button onClick={() => setShowMassUpload(false)} className="px-4 py-2 text-slate-500 font-bold text-sm">Cancelar</button>
                          <button
                            onClick={handleMassUploadJSON}
                            disabled={isSaving || !massUploadText.trim()}
                            className="bg-emerald-600 text-white px-6 py-2 rounded-xl font-bold text-sm disabled:opacity-50 hover:bg-emerald-700 transition-all"
                          >
                            {isSaving ? 'Procesando...' : 'Procesar JSON'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* TABLA DE PRODUCTOS */}
                <div className="bg-white rounded-[2rem] border border-slate-100 overflow-x-auto">
                  <table className="w-full text-left min-w-[700px]">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        <th className="p-4 w-10">
                          <input
                            type="checkbox"
                            checked={selectedProducts.length === products.length && products.length > 0}
                            onChange={e => setSelectedProducts(e.target.checked ? products.map(p => p.id) : [])}
                            className="w-5 h-5 accent-emerald-600 rounded"
                          />
                        </th>
                        {['Producto', 'Categoría', 'Proveedor', 'Precio', 'Estado', 'Acciones'].map(h => (
                          <th key={h} className="p-4 text-xs font-black text-slate-400 uppercase tracking-widest">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {products.length === 0 && (
                        <tr><td colSpan={7} className="p-8 text-center text-slate-400">No hay productos. Crea el primero.</td></tr>
                      )}
                      {products.map(product => (
                        <tr key={product.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                          <td className="p-4">
                            <input
                              type="checkbox"
                              checked={selectedProducts.includes(product.id)}
                              onChange={e => setSelectedProducts(p => e.target.checked ? [...p, product.id] : p.filter(id => id !== product.id))}
                              className="w-5 h-5 accent-emerald-600 rounded"
                            />
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              {product.image ? (
                                <img src={product.image} className="w-10 h-10 rounded-lg object-cover" referrerPolicy="no-referrer" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                              ) : (
                                <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center"><Package size={16} className="text-slate-400" /></div>
                              )}
                              <span className="font-bold text-slate-900 text-sm">{product.name}</span>
                            </div>
                          </td>
                          <td className="p-4 text-sm text-slate-600">{product.category || '—'}</td>
                          <td className="p-4 text-sm text-slate-600">
                            {supermarkets.find(s => s.id === product.provider)?.name || product.provider || '—'}
                          </td>
                          <td className="p-4 font-bold text-slate-900">{Number(product.price).toFixed(2)}€</td>
                          <td className="p-4">
                            <button
                              onClick={() => toggleProductActive(product.id, product.is_active)}
                              className={cn('flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black transition-all', product.is_active ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' : 'bg-slate-100 text-slate-500 hover:bg-slate-200')}
                            >
                              {product.is_active ? <Eye size={12} /> : <EyeOff size={12} />}
                              {product.is_active ? 'Activo' : 'Inactivo'}
                            </button>
                          </td>
                          <td className="p-4">
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  setEditingProduct({ ...product });
                                  setGalleryInput('');
                                  setTagInput('');
                                  setShowProductForm(true);
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                className="p-2 text-slate-400 hover:text-emerald-600 transition-colors"
                                title="Editar"
                              >
                                <Edit size={16} />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(product.id)}
                                className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                                title="Eliminar"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ═══ PEDIDOS ═══ */}
            {activeTab === 'orders' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-slate-900">Gestión de Pedidos ({orders.length})</h2>
                <div className="bg-white rounded-[2rem] border border-slate-100 overflow-x-auto">
                  <table className="w-full text-left min-w-[800px]">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        {['#', 'Cliente', 'Total', 'Estado', 'Repartidor', 'Comprador', 'Acciones'].map(h => (
                          <th key={h} className="p-4 text-xs font-black text-slate-400 uppercase tracking-widest">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {orders.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-slate-400">Sin pedidos</td></tr>}
                      {orders.map(order => (
                        <tr key={order.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                          <td className="p-4 font-bold text-slate-900 text-sm">#{String(order.id).slice(-6)}</td>
                          <td className="p-4 text-sm text-slate-600">{order.user_name || '—'}</td>
                          <td className="p-4 font-bold text-slate-900">{Number(order.total).toFixed(2)}€</td>
                          <td className="p-4">
                            <select
                              value={order.status}
                              onChange={e => updateOrderStatus(order.id, e.target.value)}
                              className={cn(
                                'px-3 py-1.5 rounded-full text-xs font-black uppercase outline-none border-none cursor-pointer',
                                order.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                                order.status === 'preparing' ? 'bg-blue-100 text-blue-700' :
                                order.status === 'delivering' ? 'bg-orange-100 text-orange-700' :
                                order.status === 'delivered' ? 'bg-emerald-100 text-emerald-700' :
                                'bg-red-100 text-red-700'
                              )}
                            >
                              <option value="pending">Pendiente</option>
                              <option value="preparing">Preparando</option>
                              <option value="assigned">Asignado</option>
                              <option value="delivering">En camino</option>
                              <option value="delivered">Entregado</option>
                              <option value="cancelled">Cancelado</option>
                            </select>
                          </td>
                          <td className="p-4">
                            <select
                              value={order.assigned_to || ''}
                              onChange={e => updateOrderAssignment(order.id, 'assigned_to', e.target.value)}
                              className="text-xs font-bold text-slate-500 bg-slate-50 border border-slate-100 rounded-lg p-1.5 outline-none"
                            >
                              <option value="">Sin repartidor</option>
                              {users.filter(u => u.role === 'delivery').map(u => (
                                <option key={u.id} value={u.id}>{u.name}</option>
                              ))}
                            </select>
                          </td>
                          <td className="p-4">
                            <select
                              value={order.buyer_id || ''}
                              onChange={e => updateOrderAssignment(order.id, 'buyer_id', e.target.value)}
                              className="text-xs font-bold text-slate-500 bg-slate-50 border border-slate-100 rounded-lg p-1.5 outline-none"
                            >
                              <option value="">Sin comprador</option>
                              {users.filter(u => u.role === 'buyer').map(u => (
                                <option key={u.id} value={u.id}>{u.name}</option>
                              ))}
                            </select>
                          </td>
                          <td className="p-4">
                            <button className="p-2 text-slate-400 hover:text-emerald-600 transition-colors"><Edit size={16} /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ═══ RECADOS ═══ */}
            {activeTab === 'requests' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-slate-900">Gestión de Recados ({requests.length})</h2>
                <div className="bg-white rounded-[2rem] border border-slate-100 overflow-x-auto">
                  <table className="w-full text-left min-w-[700px]">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        {['Tipo', 'Cliente', 'Descripción', 'Estado', 'Prioridad', 'Acciones'].map(h => (
                          <th key={h} className="p-4 text-xs font-black text-slate-400 uppercase tracking-widest">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {requests.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-slate-400">Sin recados</td></tr>}
                      {requests.map(req => (
                        <tr key={req.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                          <td className="p-4 font-bold text-slate-900 capitalize">{req.type}</td>
                          <td className="p-4 text-sm text-slate-600">{req.user_name}</td>
                          <td className="p-4 text-sm text-slate-600 max-w-xs">
                            <p className="truncate">{req.description}</p>
                          </td>
                          <td className="p-4">
                            <select
                              value={req.status}
                              onChange={e => updateRequestStatus(req.id, e.target.value)}
                              className={cn(
                                'px-2 py-1 rounded-full text-xs font-black uppercase outline-none border-none cursor-pointer',
                                req.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                                req.status === 'accepted' ? 'bg-blue-100 text-blue-700' :
                                req.status === 'completed' ? 'bg-emerald-100 text-emerald-700' :
                                'bg-red-100 text-red-700'
                              )}
                            >
                              <option value="pending">Pendiente</option>
                              <option value="accepted">Aceptado</option>
                              <option value="completed">Completado</option>
                              <option value="cancelled">Cancelado</option>
                            </select>
                          </td>
                          <td className="p-4">
                            <span className={cn('px-2 py-1 rounded-lg text-xs font-black', req.priority === 'high' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-500')}>
                              {req.priority === 'high' ? 'Urgente' : 'Normal'}
                            </span>
                          </td>
                          <td className="p-4">
                            <button onClick={() => deleteRequest(req.id)} className="p-2 text-slate-400 hover:text-red-600 transition-colors"><Trash2 size={16} /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ═══ SUPERMERCADOS ═══ */}
            {activeTab === 'supermarkets' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-slate-900">Supermercados</h2>
                <div className="bg-white p-6 rounded-[2rem] border border-slate-100 max-w-lg">
                  <h3 className="font-bold text-slate-900 mb-4">Añadir supermercado</h3>
                  <div className="space-y-3">
                    <input type="text" value={supForm.name} onChange={e => setSupForm(p => ({ ...p, name: e.target.value }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-sm" placeholder="Nombre (ej: Mercadona)" />
                    <div className="flex gap-3 items-center">
                      <input type="color" value={supForm.color} onChange={e => setSupForm(p => ({ ...p, color: e.target.value }))} className="w-12 h-10 rounded-lg border border-slate-200 cursor-pointer" />
                      <input type="text" value={supForm.color} onChange={e => setSupForm(p => ({ ...p, color: e.target.value }))} className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-sm font-mono" placeholder="#FF0000" />
                    </div>
                    <input type="url" value={supForm.logo_url} onChange={e => setSupForm(p => ({ ...p, logo_url: e.target.value }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-sm" placeholder="URL del logo (opcional)" />
                    <button onClick={handleCreateSupermarket} disabled={!supForm.name.trim()} className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 disabled:opacity-50 transition-all">
                      Crear supermercado
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {supermarkets.map(s => (
                    <div key={s.id} className="bg-white p-5 rounded-[2rem] border border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black" style={{ backgroundColor: s.color }}>
                          {s.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{s.name}</p>
                          <p className="text-xs font-mono text-slate-400">{s.color}</p>
                        </div>
                      </div>
                      <button onClick={() => handleDeleteSupermarket(s.id)} className="p-2 text-slate-300 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ═══ ETIQUETAS ═══ */}
            {activeTab === 'labels' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-slate-900">Etiquetas de Productos</h2>
                <div className="bg-white p-6 rounded-[2rem] border border-slate-100 max-w-sm">
                  <h3 className="font-bold text-slate-900 mb-4">Nueva etiqueta</h3>
                  <div className="space-y-3">
                    <input type="text" value={labelForm.name} onChange={e => setLabelForm(p => ({ ...p, name: e.target.value }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-sm" placeholder="Nombre de la etiqueta" />
                    <div className="flex gap-3 items-center">
                      <input type="color" value={labelForm.color} onChange={e => setLabelForm(p => ({ ...p, color: e.target.value }))} className="w-12 h-10 rounded-lg border border-slate-200 cursor-pointer" />
                      <input type="text" value={labelForm.color} onChange={e => setLabelForm(p => ({ ...p, color: e.target.value }))} className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-sm font-mono" />
                    </div>
                    <button onClick={handleCreateLabel} disabled={!labelForm.name.trim()} className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 disabled:opacity-50 transition-all">
                      Crear etiqueta
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {labels.map(label => (
                    <div key={label.id} className="bg-white p-4 rounded-[1.5rem] border border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-4 h-4 rounded-full flex-shrink-0" style={{ backgroundColor: label.color }} />
                        <span className="font-bold text-slate-900 text-sm">{label.name}</span>
                      </div>
                      <button onClick={() => handleDeleteLabel(label.id)} className="p-1.5 text-slate-300 hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ═══ RUTAS ═══ */}
            {activeTab === 'routes' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-slate-900">Rutas Semanales ({routes.length})</h2>
                  <button onClick={() => { setEditingRoute({ id: '', day: '', route: '', destinations: [], is_active: true }); setShowRouteForm(true); }} className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-2xl font-bold text-sm hover:bg-emerald-700 transition-all">
                    <Plus size={16} /> Nueva Ruta
                  </button>
                </div>

                {showRouteForm && editingRoute && (
                  <div className="bg-white p-6 rounded-[2rem] border border-emerald-200 max-w-lg space-y-4">
                    <h3 className="font-bold text-slate-900">{editingRoute.id ? 'Editar ruta' : 'Nueva ruta'}</h3>
                    <input type="text" value={editingRoute.day} onChange={e => setEditingRoute(r => r ? { ...r, day: e.target.value } : null)} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-sm" placeholder="Día (ej: Lunes)" />
                    <input type="text" value={editingRoute.route} onChange={e => setEditingRoute(r => r ? { ...r, route: e.target.value } : null)} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-sm" placeholder="Nombre de ruta (ej: Ruta Norte)" />
                    <div>
                      <div className="flex gap-2 mb-2">
                        <input type="text" value={routeDestInput} onChange={e => setRouteDestInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && routeDestInput) { setEditingRoute(r => r ? { ...r, destinations: [...r.destinations, routeDestInput] } : null); setRouteDestInput(''); } }} className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-sm" placeholder="Destino (Enter para añadir)" />
                        <button onClick={() => { if (routeDestInput) { setEditingRoute(r => r ? { ...r, destinations: [...r.destinations, routeDestInput] } : null); setRouteDestInput(''); } }} className="px-4 bg-emerald-600 text-white rounded-xl"><Plus size={16} /></button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {editingRoute.destinations.map((d, i) => (
                          <span key={i} className="flex items-center gap-1 px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-bold">
                            {d}
                            <button onClick={() => setEditingRoute(r => r ? { ...r, destinations: r.destinations.filter((_, j) => j !== i) } : null)} className="hover:text-red-500">×</button>
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-3 justify-end">
                      <button onClick={() => { setShowRouteForm(false); setEditingRoute(null); }} className="px-4 py-2 text-slate-500 font-bold text-sm">Cancelar</button>
                      <button onClick={handleSaveRoute} disabled={isSaving} className="bg-emerald-600 text-white px-6 py-2 rounded-xl font-bold text-sm disabled:opacity-50">
                        {isSaving ? 'Guardando...' : 'Guardar'}
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {routes.map(route => (
                    <div key={route.id} className="bg-white p-6 rounded-[2rem] border border-slate-100">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="font-black text-slate-900">{route.day}</h4>
                          <p className="text-xs text-slate-500 uppercase tracking-widest">{route.route}</p>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => { setEditingRoute(route); setShowRouteForm(true); }} className="p-2 text-slate-400 hover:text-emerald-600"><Edit size={16} /></button>
                          <button onClick={() => handleDeleteRoute(route.id)} className="p-2 text-slate-400 hover:text-red-600"><Trash2 size={16} /></button>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {route.destinations.map((d, i) => (
                          <span key={i} className="px-3 py-1 bg-slate-50 text-slate-600 rounded-lg text-xs font-bold">{d}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ═══ USUARIOS ═══ */}
            {activeTab === 'users' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-slate-900">Usuarios ({users.length})</h2>
                <div className="bg-white rounded-[2rem] border border-slate-100 overflow-x-auto">
                  <table className="w-full text-left min-w-[600px]">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        {['Nombre', 'Email', 'Teléfono', 'Rol', 'Acciones'].map(h => (
                          <th key={h} className="p-4 text-xs font-black text-slate-400 uppercase tracking-widest">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {users.map(u => (
                        <tr key={u.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-sm">
                                {u.name?.charAt(0)?.toUpperCase() || '?'}
                              </div>
                              <span className="font-bold text-slate-900 text-sm">{u.name}</span>
                            </div>
                          </td>
                          <td className="p-4 text-sm text-slate-600">{u.email}</td>
                          <td className="p-4 text-sm text-slate-600">{u.phone || '—'}</td>
                          <td className="p-4">
                            <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold uppercase">{u.role || 'client'}</span>
                          </td>
                          <td className="p-4 text-sm text-slate-400">{u.id.slice(-8)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ═══ PERSONAL ═══ */}
            {activeTab === 'staff' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-slate-900">Personal</h2>
                  <button onClick={() => setShowStaffForm(!showStaffForm)} className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-2xl font-bold text-sm hover:bg-emerald-700 transition-all">
                    <Plus size={16} /> Nuevo Personal
                  </button>
                </div>
                {showStaffForm && (
                  <div className="bg-white p-6 rounded-[2rem] border border-emerald-200 max-w-2xl">
                    <h3 className="font-bold text-slate-900 mb-4">Crear perfil de personal</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <input type="text" value={newStaffForm.name} onChange={e => setNewStaffForm(p => ({ ...p, name: e.target.value }))} className="bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-sm" placeholder="Nombre completo *" />
                      <input type="email" value={newStaffForm.email} onChange={e => setNewStaffForm(p => ({ ...p, email: e.target.value }))} className="bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-sm" placeholder="Email *" />
                      <input type="tel" value={newStaffForm.phone} onChange={e => setNewStaffForm(p => ({ ...p, phone: e.target.value }))} className="bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-sm" placeholder="Teléfono" />
                      <select value={newStaffForm.role} onChange={e => setNewStaffForm(p => ({ ...p, role: e.target.value }))} className="bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-sm font-bold">
                        <option value="delivery">Repartidor</option>
                        <option value="buyer">Comprador</option>
                        <option value="operator">Operador</option>
                        <option value="logistics">Logística</option>
                      </select>
                      <input type="text" value={newStaffForm.specialty} onChange={e => setNewStaffForm(p => ({ ...p, specialty: e.target.value }))} className="col-span-2 bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-sm" placeholder="Especialidad (opcional)" />
                    </div>
                    <div className="flex justify-end gap-3 mt-4">
                      <button onClick={() => setShowStaffForm(false)} className="px-4 py-2 text-slate-500 font-bold text-sm">Cancelar</button>
                      <button onClick={handleCreateStaff} disabled={isSaving} className="bg-emerald-600 text-white px-6 py-2 rounded-xl font-bold text-sm disabled:opacity-50">
                        {isSaving ? 'Creando...' : 'Crear perfil'}
                      </button>
                    </div>
                  </div>
                )}
                <div className="grid md:grid-cols-3 gap-6">
                  {['delivery', 'buyer', 'operator'].map(role => (
                    <div key={role} className="bg-white p-6 rounded-[2rem] border border-slate-100">
                      <h3 className="font-bold text-slate-900 mb-4 capitalize">{role === 'delivery' ? 'Repartidores' : role === 'buyer' ? 'Compradores' : 'Operadores'}</h3>
                      {users.filter(u => u.role === role).map(u => (
                        <div key={u.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 mb-2">
                          <div className="w-8 h-8 rounded-lg bg-white border border-slate-100 flex items-center justify-center font-bold text-emerald-600 text-sm">{u.name?.charAt(0)}</div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-slate-900 text-sm truncate">{u.name}</p>
                            <p className="text-xs text-slate-500 truncate">{u.email}</p>
                          </div>
                          <div className={`w-2 h-2 rounded-full flex-shrink-0 ${u.is_available ? 'bg-emerald-400' : 'bg-slate-300'}`} />
                        </div>
                      ))}
                      {users.filter(u => u.role === role).length === 0 && (
                        <p className="text-slate-400 text-sm text-center py-4">Sin {role === 'delivery' ? 'repartidores' : role === 'buyer' ? 'compradores' : 'operadores'}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ═══ POPUPS ═══ */}
            {activeTab === 'popups' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-slate-900">Popups y Promociones</h2>
                  <button onClick={() => setEditingPopup({ id: '', title: '', description: '', image: '', link: '', is_active: true, target_page: 'all', display_time: 5 })} className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-2xl font-bold text-sm hover:bg-emerald-700 transition-all">
                    <Plus size={16} /> Nuevo Popup
                  </button>
                </div>

                {editingPopup && (
                  <div className="bg-white p-8 rounded-[2.5rem] border border-emerald-200 max-w-2xl space-y-4">
                    <h3 className="font-bold text-slate-900">{editingPopup.id ? 'Editar Popup' : 'Nuevo Popup'}</h3>
                    <input type="text" value={editingPopup.title} onChange={e => setEditingPopup(p => p ? { ...p, title: e.target.value } : null)} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-sm" placeholder="Título" />
                    <textarea value={editingPopup.description} onChange={e => setEditingPopup(p => p ? { ...p, description: e.target.value } : null)} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-sm h-24 resize-none" placeholder="Descripción" />
                    <input type="url" value={editingPopup.image} onChange={e => setEditingPopup(p => p ? { ...p, image: e.target.value } : null)} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-sm" placeholder="URL Imagen" />
                    <input type="text" value={editingPopup.link} onChange={e => setEditingPopup(p => p ? { ...p, link: e.target.value } : null)} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-sm" placeholder="Enlace de destino" />
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-slate-400 uppercase block mb-1">Página destino</label>
                        <select value={editingPopup.target_page} onChange={e => setEditingPopup(p => p ? { ...p, target_page: e.target.value } : null)} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-sm">
                          <option value="all">Todas</option>
                          <option value="home">Solo Inicio</option>
                          <option value="market">Solo Catálogo</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-400 uppercase block mb-1">Retraso (seg)</label>
                        <input type="number" value={editingPopup.display_time} onChange={e => setEditingPopup(p => p ? { ...p, display_time: parseInt(e.target.value) || 5 } : null)} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-sm" min="1" max="60" />
                      </div>
                    </div>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" checked={editingPopup.is_active} onChange={e => setEditingPopup(p => p ? { ...p, is_active: e.target.checked } : null)} className="w-5 h-5 accent-emerald-600" />
                      <span className="font-bold text-slate-700 text-sm">Popup activo</span>
                    </label>
                    <div className="flex justify-end gap-3">
                      <button onClick={() => setEditingPopup(null)} className="px-4 py-2 text-slate-500 font-bold text-sm">Cancelar</button>
                      <button onClick={handleSavePopup} disabled={isSaving} className="bg-emerald-600 text-white px-6 py-2 rounded-xl font-bold text-sm disabled:opacity-50">
                        {isSaving ? 'Guardando...' : 'Guardar Popup'}
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {popups.map(popup => (
                    <div key={popup.id} className="bg-white p-5 rounded-[2rem] border border-slate-100 flex gap-4">
                      {popup.image && <img src={popup.image} className="w-20 h-20 rounded-xl object-cover flex-shrink-0" referrerPolicy="no-referrer" />}
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start gap-2">
                          <h4 className="font-bold text-slate-900 text-sm">{popup.title}</h4>
                          <div className="flex gap-1 flex-shrink-0">
                            <button onClick={() => setEditingPopup(popup)} className="p-1.5 text-slate-400 hover:text-emerald-600"><Edit size={14} /></button>
                            <button onClick={() => handleDeletePopup(popup.id)} className="p-1.5 text-slate-400 hover:text-red-500"><Trash2 size={14} /></button>
                          </div>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">{popup.description}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${popup.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                            {popup.is_active ? 'Activo' : 'Inactivo'}
                          </span>
                          <span className="text-xs text-slate-400">{popup.target_page} • {popup.display_time}s</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ═══ CONFIGURACIÓN INICIO ═══ */}
            {activeTab === 'home-settings' && (
              <div className="space-y-8">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-slate-900">Configuración de Inicio</h2>
                  <button onClick={saveHomeSettings} disabled={isSaving} className="flex items-center gap-2 bg-emerald-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-emerald-700 disabled:opacity-50 transition-all">
                    {isSaving ? <><Loader2 size={16} className="animate-spin" /> Guardando...</> : <><Save size={16} /> Guardar cambios</>}
                  </button>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-white p-6 rounded-[2rem] border border-slate-100">
                    <h3 className="font-bold text-slate-900 mb-4">Secciones visibles</h3>
                    {([
                      { key: 'show_hero', label: 'Hero Principal' },
                      { key: 'show_carousel', label: 'Carrusel de Productos' },
                      { key: 'show_offer_of_week', label: 'Oferta de la Semana' },
                      { key: 'show_how_it_works', label: 'Cómo Funciona' },
                      { key: 'show_services', label: 'Servicios' },
                      { key: 'show_weekly_routes', label: 'Rutas Semanales' },
                    ] as { key: keyof HomeSettings; label: string }[]).map(s => (
                      <label key={s.key} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 mb-2 cursor-pointer hover:bg-slate-100 transition-colors">
                        <span className="font-bold text-slate-700 text-sm">{s.label}</span>
                        <input
                          type="checkbox"
                          checked={Boolean(homeSettings[s.key])}
                          onChange={e => setHomeSettings(p => ({ ...p, [s.key]: e.target.checked }))}
                          className="w-5 h-5 accent-emerald-600"
                        />
                      </label>
                    ))}
                  </div>
                  <div className="bg-white p-6 rounded-[2rem] border border-slate-100">
                    <h3 className="font-bold text-slate-900 mb-4">Oferta destacada</h3>
                    <select
                      value={homeSettings.offer_product_id || ''}
                      onChange={e => setHomeSettings(p => ({ ...p, offer_product_id: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-sm font-bold"
                    >
                      <option value="">Sin oferta destacada</option>
                      {products.map(p => <option key={p.id} value={p.id}>{p.name} — {Number(p.price).toFixed(2)}€</option>)}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* ═══ TARIFAS ═══ */}
            {activeTab === 'delivery-settings' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-slate-900">Tarifas e Impuestos</h2>
                  <button onClick={saveHomeSettings} disabled={isSaving} className="flex items-center gap-2 bg-emerald-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-emerald-700 disabled:opacity-50 transition-all">
                    {isSaving ? 'Guardando...' : 'Guardar'}
                  </button>
                </div>
                <div className="grid md:grid-cols-2 gap-6 max-w-2xl">
                  <div className="bg-white p-6 rounded-[2rem] border border-slate-100 space-y-4">
                    <h3 className="font-bold text-slate-900">Tarifas de domicilio</h3>
                    <div>
                      <label className="text-xs font-bold text-slate-400 uppercase block mb-1">Tarifa base (€)</label>
                      <input type="number" step="0.50" value={homeSettings.delivery_base_fee} onChange={e => setHomeSettings(p => ({ ...p, delivery_base_fee: parseFloat(e.target.value) }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none" />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-400 uppercase block mb-1">Precio por km (€)</label>
                      <input type="number" step="0.10" value={homeSettings.delivery_km_fee} onChange={e => setHomeSettings(p => ({ ...p, delivery_km_fee: parseFloat(e.target.value) }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none" />
                    </div>
                  </div>
                  <div className="bg-white p-6 rounded-[2rem] border border-slate-100 space-y-4">
                    <h3 className="font-bold text-slate-900">IVA</h3>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" checked={homeSettings.show_tax} onChange={e => setHomeSettings(p => ({ ...p, show_tax: e.target.checked }))} className="w-5 h-5 accent-emerald-600" />
                      <span className="font-bold text-slate-700 text-sm">Aplicar impuestos</span>
                    </label>
                    <div>
                      <label className="text-xs font-bold text-slate-400 uppercase block mb-1">Porcentaje (%)</label>
                      <input type="number" step="1" value={homeSettings.tax_percentage} onChange={e => setHomeSettings(p => ({ ...p, tax_percentage: parseFloat(e.target.value) }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none" disabled={!homeSettings.show_tax} />
                    </div>
                  </div>
                  <div className="md:col-span-2 bg-white p-6 rounded-[2rem] border border-slate-100 space-y-3">
                    <h3 className="font-bold text-slate-900">Mensaje de confirmación</h3>
                    <textarea value={homeSettings.confirmation_message} onChange={e => setHomeSettings(p => ({ ...p, confirmation_message: e.target.value }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none h-24 resize-none text-sm" placeholder="Mensaje tras completar el pedido..." />
                    <input type="url" value={homeSettings.confirmation_image} onChange={e => setHomeSettings(p => ({ ...p, confirmation_image: e.target.value }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-sm" placeholder="URL de imagen de confirmación" />
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};
