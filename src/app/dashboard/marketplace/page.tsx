"use client";

import { useMemo, useState } from "react";
import { Check, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { ModuleRecords } from "@/components/module-records";
import { usePersistentState } from "@/lib/client-storage";

const products = [
  { id: "milk-a2", name: "A2 farm milk", farm: "Sahyadri Dairy", category: "Milk & dairy", price: 78, unit: "L", stock: "Available today" },
  { id: "honey-forest", name: "Raw forest honey", farm: "Green Valley Apiary", category: "Honey", price: 420, unit: "500g", stock: "12 jars left" },
  { id: "greens-box", name: "Fresh leafy box", farm: "HydroGrow", category: "Greens", price: 299, unit: "box", stock: "Harvested today" },
  { id: "eggs-free-range", name: "Free-range eggs", farm: "FarmFresh", category: "Eggs", price: 210, unit: "dozen", stock: "Delivery tomorrow" },
  { id: "coconut-tender", name: "Tender coconuts", farm: "Konkan Grove", category: "Coconut", price: 420, unit: "12", stock: "In stock" },
  { id: "paneer-artisan", name: "Artisan paneer", farm: "Sahyadri Dairy", category: "Milk & dairy", price: 190, unit: "250g", stock: "Made this morning" },
];

type CartLine = { productId: string; quantity: number };
type SandboxOrder = { id: string; total: number; items: number; createdAt: string };

export default function MarketplacePage() {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [cart, setCart] = usePersistentState<CartLine[]>("marketplace:cart", []);
  const [orders, setOrders] = usePersistentState<SandboxOrder[]>("marketplace:orders", []);
  const [cartOpen, setCartOpen] = useState(false);
  const [lastOrder, setLastOrder] = useState<SandboxOrder | null>(null);
  const [message, setMessage] = useState("");
  const visible = useMemo(() => products.filter((product) => (category === "All" || product.category === category) && [product.name, product.farm, product.category].join(" ").toLowerCase().includes(query.trim().toLowerCase())), [category, query]);
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + (products.find((product) => product.id === item.productId)?.price ?? 0) * item.quantity, 0);

  function changeQuantity(productId: string, change: number) {
    setCart((current) => {
      const existing = current.find((item) => item.productId === productId);
      if (!existing && change > 0) return [...current, { productId, quantity: 1 }];
      return current.map((item) => item.productId === productId ? { ...item, quantity: item.quantity + change } : item).filter((item) => item.quantity > 0);
    });
    const product = products.find((item) => item.id === productId);
    if (change > 0 && product) setMessage(`${product.name} added to your cart.`);
  }

  function checkout() {
    if (cart.length === 0) {
      setMessage("Add at least one product before checkout.");
      return;
    }
    const order = { id: `AO-${Date.now().toString().slice(-6)}`, total: subtotal, items: itemCount, createdAt: new Date().toISOString() };
    setOrders((current) => [order, ...current]);
    setCart([]);
    setCartOpen(false);
    setLastOrder(order);
    setMessage(`Sandbox order ${order.id} placed.`);
  }

  return (
    <>
      <header className="market-hero"><div><p className="eyebrow">Farm to home · sandbox catalogue</p><h1>Good food, grown nearby.</h1><p>Shop traceable products and complete a safe sandbox INR checkout.</p><div className="market-search"><input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search marketplace" placeholder="Search milk, honey, greens…" /><button className="button primary" type="button" onClick={() => setCartOpen(true)}><ShoppingBag size={16} /> Cart · {itemCount}</button></div></div></header>
      <p className="feedback" aria-live="polite">{message}</p>
      {lastOrder && <aside className="alert-banner info" role="status"><Check size={18} /><strong>Sandbox order confirmed</strong><span>{lastOrder.id} · ₹{lastOrder.total.toLocaleString("en-IN")} · No payment was charged.</span><a href="/dashboard/eggs">Track orders →</a></aside>}
      <div className="category-pills" aria-label="Marketplace categories">{["All", "Milk & dairy", "Eggs", "Greens", "Honey", "Coconut"].map((item) => <button type="button" className={category === item ? "active" : ""} aria-pressed={category === item} onClick={() => setCategory(item)} key={item}>{item}</button>)}</div>
      {visible.length === 0 ? <section className="panel records-empty"><strong>No matching products</strong><span>Try another farm, product, or category.</span><button className="button secondary" type="button" onClick={() => { setQuery(""); setCategory("All"); }}>Clear filters</button></section> : <section className="product-grid">{visible.map((product) => <article className="product-card" key={product.id}><div className="product-art" aria-hidden="true">{product.name[0]}</div><div><p>{product.farm}</p><h2>{product.name}</h2><span>{product.stock}</span><footer><strong>₹{product.price} / {product.unit}</strong><button className="button primary" type="button" onClick={() => changeQuantity(product.id, 1)}>Add to cart</button></footer></div></article>)}</section>}

      {orders.length > 0 && <section className="panel"><div className="section-heading"><div><p className="eyebrow">Customer activity</p><h2>Recent sandbox orders</h2></div><a href="/dashboard/eggs">Open order operations →</a></div><div className="records-table">{orders.slice(0, 3).map((order) => <article key={order.id}><span className="record-status active">sandbox</span><div><strong>{order.id}</strong><small>{order.items} items · Payment simulation</small></div><time>{new Date(order.createdAt).toLocaleDateString("en-IN")}</time><strong>₹{order.total.toLocaleString("en-IN")}</strong></article>)}</div></section>}

      <ModuleRecords module="marketplace" name="Product & order" />

      {cartOpen && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false); }}><section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="cart-title"><div className="section-heading"><div><p className="eyebrow">Persistent cart</p><h2 id="cart-title">Your basket</h2></div><button className="icon-button" type="button" aria-label="Close cart" onClick={() => setCartOpen(false)}><X size={18} /></button></div>{cart.length === 0 ? <div className="records-empty"><ShoppingBag size={28} /><strong>Your cart is empty</strong><span>Add a farm product to begin.</span></div> : <div className="records-table">{cart.map((line) => { const product = products.find((item) => item.id === line.productId); if (!product) return null; return <article key={line.productId}><div><strong>{product.name}</strong><small>₹{product.price} / {product.unit}</small></div><div style={{ display: "flex", alignItems: "center", gap: 8 }}><button className="icon-button" type="button" aria-label={`Decrease ${product.name}`} onClick={() => changeQuantity(product.id, -1)}><Minus size={16} /></button><strong>{line.quantity}</strong><button className="icon-button" type="button" aria-label={`Increase ${product.name}`} onClick={() => changeQuantity(product.id, 1)}><Plus size={16} /></button></div><strong>₹{(product.price * line.quantity).toLocaleString("en-IN")}</strong><button className="icon-button" type="button" aria-label={`Remove ${product.name}`} onClick={() => setCart((current) => current.filter((item) => item.productId !== product.id))}><Trash2 size={16} /></button></article>; })}</div>}<div className="settings-row"><span>Subtotal</span><strong>₹{subtotal.toLocaleString("en-IN")}</strong></div><p className="muted">Sandbox checkout: delivery and Razorpay settlement are not connected. No real charge will be made.</p><button className="button primary" type="button" disabled={cart.length === 0} onClick={checkout}>Place sandbox order</button></section></div>}
    </>
  );
}
