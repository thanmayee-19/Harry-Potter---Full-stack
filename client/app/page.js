// client/app/page.js
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

export default function HomePage() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [user, setUser] = useState(null);
  const [addingId, setAddingId] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) setUser(JSON.parse(savedUser));
    fetchProducts();
  }, []);

  useEffect(() => {
    const query = search.toLowerCase();
    setFiltered(
      products.filter((p) =>
        p.name.toLowerCase().includes(query) ||
        (p.description && p.description.toLowerCase().includes(query))
      )
    );
  }, [search, products]);

  const fetchProducts = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/products');
      const data = await res.json();
      setProducts(data);
      setFiltered(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productId) => {
    const token = localStorage.getItem('token');
    if (!token) { router.push('/customer-login'); return; }
    setAddingId(productId);
    try {
      const res = await fetch('http://localhost:5000/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', authorization: token },
        body: JSON.stringify({ product_id: productId, quantity: 1 }),
      });
      if (res.ok) alert('Added to cart!');
      else alert('Failed to add to cart!');
    } catch (err) {
      alert('Something went wrong!');
    } finally {
      setAddingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    router.push('/customer-login');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#1a0a2e', color: '#f0e6d3', fontFamily: 'sans-serif' }}>

      {/* ── Navbar ── */}
      <nav style={{ background: '#0d0620', padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #7c3aed', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 22, color: '#fbbf24', fontWeight: 500, letterSpacing: 2 }}>⚡ Diagon Alley</span>
          <span style={{ fontSize: 11, color: '#a78bfa', background: '#2d1b69', padding: '3px 8px', borderRadius: 20, border: '0.5px solid #7c3aed' }}>Est. 990 AD</span>
        </div>

        {/* Search */}
        <div style={{ flex: 1, maxWidth: 400, margin: '0 24px' }}>
          <input
            type="text"
            placeholder="Search magical items..."
            style={{ width: '100%', background: '#2d1b69', border: '0.5px solid #7c3aed', color: '#f0e6d3', padding: '8px 16px', borderRadius: 20, fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Nav Right */}
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          {user ? (
            <>
              <span style={{ fontSize: 13, color: '#a78bfa' }}>Hello, {user.name.split(' ')[0]}</span>
              <Link href="/cart" style={{ background: '#7c3aed', color: '#f0e6d3', padding: '7px 16px', borderRadius: 20, fontSize: 13, textDecoration: 'none' }}>
                🧺 Cart
              </Link>
              <button onClick={handleLogout} style={{ background: 'transparent', color: '#a78bfa', border: '0.5px solid #7c3aed', padding: '7px 16px', borderRadius: 20, fontSize: 13, cursor: 'pointer' }}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/customer-login" style={{ color: '#a78bfa', fontSize: 13, textDecoration: 'none' }}>Sign In</Link>
              <Link href="/register" style={{ background: '#7c3aed', color: '#f0e6d3', padding: '7px 16px', borderRadius: 20, fontSize: 13, textDecoration: 'none' }}>
                Register
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* ── Hero Banner ── */}
      <div style={{ background: '#0d0620', padding: '48px 24px', textAlign: 'center', borderBottom: '1px solid #7c3aed' }}>
        <p style={{ fontSize: 11, color: '#a78bfa', letterSpacing: 4, margin: '0 0 8px' }}>WELCOME TO</p>
        <h1 style={{ fontSize: 36, color: '#fbbf24', fontWeight: 500, margin: '0 0 8px', letterSpacing: 3 }}>
          DIAGON ALLEY
        </h1>
        <p style={{ fontSize: 14, color: '#c4b5fd', margin: '0 0 24px' }}>
          Your one-stop shop for all magical supplies since 990 AD
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
          {['🪄 Wands', '🦉 Owls', '📚 Books', '🧪 Potions', '🧹 Brooms', '🎃 Costumes'].map((tag) => (
            <span key={tag} style={{ background: '#2d1b69', color: '#a78bfa', fontSize: 12, padding: '4px 14px', borderRadius: 20, border: '0.5px solid #7c3aed' }}>
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* ── Products Grid ── */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>

        {search && (
          <p style={{ fontSize: 13, color: '#a78bfa', marginBottom: 16 }}>
            Showing {filtered.length} result{filtered.length !== 1 ? 's' : ''} for
            <span style={{ color: '#fbbf24' }}> &quot{search}&quot</span>
          </p>
        )}

        {loading ? (
          <div style={{ textAlign: 'center', color: '#a78bfa', marginTop: 80, fontSize: 16 }}>
            🔮 Summoning products...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#a78bfa', marginTop: 80, fontSize: 16 }}>
            {search ? `No magical items found for "${search}" 🪄` : '🪄 The shelves are empty!'}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 }}>
            {filtered.map((product) => (
              <div key={product.id} style={{ background: '#0d0620', border: '0.5px solid #7c3aed', borderRadius: 12, overflow: 'hidden', display: 'flex', flexDirection: 'column', transition: 'border-color 0.2s' }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = '#a78bfa'}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = '#7c3aed'}
              >
                {/* Image */}
                <Link href={`/product/${product.id}`}>
                  <div style={{ height: 180, background: '#1a0a2e', display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: '0.5px solid #7c3aed', position: 'relative', overflow: 'hidden' }}>
                    {product.image_url ? (
                      <Image
                        src={product.image_url}
                        alt={product.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 25vw"
                        className="object-contain p-3"
                      />
                    ) : (
                      <span style={{ fontSize: 48 }}>🪄</span>
                    )}
                  </div>
                </Link>

                {/* Info */}
                <div style={{ padding: 16, display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <Link href={`/product/${product.id}`} style={{ textDecoration: 'none' }}>
                    <p style={{ fontSize: 14, fontWeight: 500, color: '#f0e6d3', margin: '0 0 4px', lineHeight: 1.4 }}>
                      {product.name}
                    </p>
                  </Link>
                  <p style={{ fontSize: 12, color: '#a78bfa', margin: '0 0 10px', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                    {product.description || 'A mysterious magical item'}
                  </p>

                  <div style={{ marginTop: 'auto' }}>
                    <p style={{ fontSize: 18, fontWeight: 500, color: '#fbbf24', margin: '0 0 4px' }}>
                      ₹{parseFloat(product.price).toLocaleString('en-IN')}
                    </p>
                    <p style={{ fontSize: 11, margin: '0 0 12px', color: product.stock > 10 ? '#34d399' : product.stock > 0 ? '#f97316' : '#ef4444' }}>
                      {product.stock > 10 ? '✦ In Stock' : product.stock > 0 ? `⚠ Only ${product.stock} left!` : '✕ Out of Stock'}
                    </p>
                    <button
                      onClick={() => addToCart(product.id)}
                      disabled={product.stock === 0 || addingId === product.id}
                      style={{ width: '100%', background: product.stock === 0 ? '#374151' : '#7c3aed', color: product.stock === 0 ? '#6b7280' : '#f0e6d3', border: 'none', padding: '9px', borderRadius: 8, fontSize: 13, cursor: product.stock === 0 ? 'not-allowed' : 'pointer', transition: 'background 0.2s' }}
                    >
                      {addingId === product.id ? '✨ Adding...' : product.stock === 0 ? 'Out of Stock' : '🧺 Add to Cart'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Footer ── */}
      <footer style={{ background: '#0d0620', borderTop: '1px solid #7c3aed', textAlign: 'center', padding: '24px', marginTop: 40 }}>
        <p style={{ fontSize: 14, color: '#fbbf24', margin: '0 0 4px' }}>⚡ Diagon Alley</p>
        <p style={{ fontSize: 12, color: '#a78bfa', margin: 0 }}>
          Serving wizards since 2026 AD — Built with Next.js + Node.js + PostgreSQL
        </p>
      </footer>
    </div>
  );
}