import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ShoppingBag,
  Store,
  FileText,
  Truck,
  ShieldCheck,
  Clock,
  Phone,
  MessageCircle,
  ChevronRight,
  CheckCircle2,
  Percent,
} from 'lucide-react'
import { api } from '../lib/api.js'
import { useSettingsStore } from '../store/settingsStore.js'

function NormalHome() {
  return (
    <div className="w-full">
      {/* ========== HERO SECTION ========== */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary to-primary-dark text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-40 h-40 rounded-full bg-accent blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-56 h-56 rounded-full bg-white blur-3xl"></div>
        </div>

        <div className="container mx-auto px-4 py-12 md:py-20 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-full px-4 py-1.5 mb-6 text-sm font-medium">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse"></span>
              Market Errands & Staple Foods Delivery
            </div>

            <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-4">
              Making Your Shopping
              <span className="block text-accent">Easier</span>
            </h1>

            <p className="text-base sm:text-lg md:text-xl text-white/90 mb-8 max-w-2xl mx-auto leading-relaxed">
              Rice, beans, garri, cooking oil, tomatoes, onions and all your household essentials delivered to your door. No stress. No market wahala.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
              <Link
                to="/shop"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-dark text-black font-semibold text-base px-7 py-3.5 rounded-2xl transition-all shadow-lg shadow-accent/30"
              >
                <Store className="w-5 h-5" />
                Shop Now
              </Link>

              <Link
                to="/shop-list"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white font-semibold text-base px-7 py-3.5 rounded-2xl transition-all border border-white/20"
              >
                <ShoppingBag className="w-5 h-5" />
                Make Your List
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-white/80">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-accent" />
                No account needed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-accent" />
                Real-time totals
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-accent" />
                Quote or Pay & Deliver
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ========== QUICK ACTIONS ========== */}
      <section className="container mx-auto px-4 -mt-8 relative z-20">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            to="/shop"
            className="group bg-[rgb(var(--card))] rounded-2xl p-5 shadow-soft border border-[rgb(var(--border))] hover:shadow-soft-lg hover:border-primary/30 transition-all"
          >
            <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-white transition-colors">
              <Store className="w-6 h-6" />
            </div>
            <h3 className="font-heading font-semibold text-lg mb-1">Browse Shop</h3>
            <p className="text-sm text-[rgb(var(--muted-foreground))] mb-3">
              See rice, beans, garri, oil and more with prices
            </p>
            <span className="inline-flex items-center text-sm font-medium text-primary">
              Open Shop <ChevronRight className="w-4 h-4 ml-0.5" />
            </span>
          </Link>

          <Link
            to="/shop-list"
            className="group bg-[rgb(var(--card))] rounded-2xl p-5 shadow-soft border border-[rgb(var(--border))] hover:shadow-soft-lg hover:border-primary/30 transition-all"
          >
            <div className="w-12 h-12 rounded-xl bg-accent/15 text-accent-dark flex items-center justify-center mb-4 group-hover:bg-accent group-hover:text-black transition-colors">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <h3 className="font-heading font-semibold text-lg mb-1">Build Your List</h3>
            <p className="text-sm text-[rgb(var(--muted-foreground))] mb-3">
              Add items, see total + delivery fee update live
            </p>
            <span className="inline-flex items-center text-sm font-medium text-primary">
              Start List <ChevronRight className="w-4 h-4 ml-0.5" />
            </span>
          </Link>

          <Link
            to="/quote"
            className="group bg-[rgb(var(--card))] rounded-2xl p-5 shadow-soft border border-[rgb(var(--border))] hover:shadow-soft-lg hover:border-primary/30 transition-all"
          >
            <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-white transition-colors">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="font-heading font-semibold text-lg mb-1">Get a Quote</h3>
            <p className="text-sm text-[rgb(var(--muted-foreground))] mb-3">
              Send your list and a sales rep will call you
            </p>
            <span className="inline-flex items-center text-sm font-medium text-primary">
              Request Quote <ChevronRight className="w-4 h-4 ml-0.5" />
            </span>
          </Link>
        </div>
      </section>

      {/* ========== SERVICES / WHAT WE HANDLE ========== */}
      <section className="container mx-auto px-4 py-14 md:py-16">
        <div className="text-center mb-10">
          <h2 className="font-heading text-2xl md:text-3xl font-bold mb-3">
            What We Deliver
          </h2>
          <p className="text-[rgb(var(--muted-foreground))] max-w-xl mx-auto">
            Everyday staples and household essentials — bought for you and delivered to your doorstep.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
          {[
            { name: 'Rice', desc: 'Royal Stallion & more' },
            { name: 'Beans', desc: 'White, brown, honey' },
            { name: 'Garri', desc: 'Ijebu, white, yellow' },
            { name: 'Cooking Oil', desc: 'Kings, Power, etc.' },
            { name: 'Tomatoes', desc: 'Fresh & tinned' },
            { name: 'Onions', desc: 'Red & white' },
          ].map((item) => (
            <div
              key={item.name}
              className="bg-[rgb(var(--card))] border border-[rgb(var(--border))] rounded-2xl p-4 text-center hover:border-primary/40 transition-colors"
            >
              <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="text-primary font-bold text-lg">{item.name.charAt(0)}</span>
              </div>
              <h3 className="font-semibold text-sm md:text-base">{item.name}</h3>
              <p className="text-xs text-[rgb(var(--muted-foreground))] mt-1">{item.desc}</p>
            </div>
          ))}
        </div>

        <p className="text-center text-sm text-[rgb(var(--muted-foreground))] mt-6">
          Plus noodles, seasonings, drinks, and other household items. Just add them to your list.
        </p>
      </section>

      {/* ========== HOW IT WORKS ========== */}
      <section className="bg-[rgb(var(--muted))]/50 py-14 md:py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="font-heading text-2xl md:text-3xl font-bold mb-3">
              How It Works
            </h2>
            <p className="text-[rgb(var(--muted-foreground))] max-w-xl mx-auto">
              Simple steps. No stress. No forced account.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {[
              {
                step: '01',
                title: 'Build Your List',
                text: 'Add products from the shop or type any custom item with your own price.',
              },
              {
                step: '02',
                title: 'See Live Total',
                text: 'Watch the subtotal, delivery fee and grand total update in real time.',
              },
              {
                step: '03',
                title: 'Choose Path',
                text: 'Submit as Quote for negotiation, or Fulfil Order and pay immediately.',
              },
              {
                step: '04',
                title: 'We Deliver',
                text: 'We shop, pack and deliver to your door. Track every step.',
              },
            ].map((item) => (
              <div key={item.step} className="relative">
                <div className="bg-[rgb(var(--card))] rounded-2xl p-5 h-full border border-[rgb(var(--border))]">
                  <span className="text-3xl font-heading font-bold text-primary/20">
                    {item.step}
                  </span>
                  <h3 className="font-heading font-semibold text-lg mt-2 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[rgb(var(--muted-foreground))] leading-relaxed">
                    {item.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== WHY CHOOSE US ========== */}
      <section className="container mx-auto px-4 py-14 md:py-16">
        <div className="text-center mb-10">
          <h2 className="font-heading text-2xl md:text-3xl font-bold mb-3">
            Why People Choose Dadiyatta
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-5xl mx-auto">
          <div className="flex gap-4 p-5 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))]">
            <div className="shrink-0 w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold mb-1">Fast & Simple</h3>
              <p className="text-sm text-[rgb(var(--muted-foreground))]">
                No long forms. No forced signup. Build list and send in minutes.
              </p>
            </div>
          </div>

          <div className="flex gap-4 p-5 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))]">
            <div className="shrink-0 w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold mb-1">Trusted Service</h3>
              <p className="text-sm text-[rgb(var(--muted-foreground))]">
                Real team, real deliveries, real products. You see what we buy.
              </p>
            </div>
          </div>

          <div className="flex gap-4 p-5 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))]">
            <div className="shrink-0 w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold mb-1">Doorstep Delivery</h3>
              <p className="text-sm text-[rgb(var(--muted-foreground))]">
                We handle the market stress and bring everything to your house.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========== CTA BANNER ========== */}
      <section className="container mx-auto px-4 pb-14 md:pb-16">
        <div className="relative overflow-hidden rounded-3xl bg-primary text-white px-6 py-10 md:px-12 md:py-14 text-center">
          <div className="absolute top-0 right-0 w-40 h-40 bg-accent/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          
          <h2 className="font-heading text-2xl md:text-3xl font-bold mb-3 relative z-10">
            Ready to stop going to market?
          </h2>
          <p className="text-white/85 mb-7 max-w-lg mx-auto relative z-10">
            Build your list now. See the total instantly. Choose Quote or Fulfil Order.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 relative z-10">
            <Link
              to="/shop-list"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-dark text-black font-semibold px-7 py-3.5 rounded-2xl transition-all"
            >
              <ShoppingBag className="w-5 h-5" />
              Start Your List
            </Link>
            <Link
              to="/quote"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 text-white font-semibold px-7 py-3.5 rounded-2xl transition-all border border-white/25"
            >
              Request a Quote
            </Link>
          </div>
        </div>
      </section>

      {/* ========== CONTACT STRIP ========== */}
      <section className="border-t border-[rgb(var(--border))] bg-[rgb(var(--card))]">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <h3 className="font-heading font-semibold text-lg mb-1">
                Need help right now?
              </h3>
              <p className="text-sm text-[rgb(var(--muted-foreground))]">
                Call or WhatsApp us. We are ready to assist.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <a
                href="tel:08036278780"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white font-medium text-sm hover:bg-primary-dark transition-colors"
              >
                <Phone className="w-4 h-4" />
                0803 627 8780
              </a>
              <a
                href="https://wa.me/2348036278780"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[rgb(var(--border))] font-medium text-sm hover:bg-[rgb(var(--muted))] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-primary" />
                WhatsApp Us
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ========== FOOTER ========== */}
      <footer className="border-t border-[rgb(var(--border))] bg-[rgb(var(--background))]">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-sm">
                D
              </div>
              <div>
                <p className="font-heading font-bold text-sm text-primary leading-tight">
                  Dadiyatta Enterprises
                </p>
                <p className="text-[10px] text-[rgb(var(--muted-foreground))]">
                  Nigeria
                </p>
              </div>
            </div>

            <p className="text-xs text-[rgb(var(--muted-foreground))] text-center">
              © {new Date().getFullYear()} Dadiyatta Enterprises Nigeria. Making your shopping easier.
            </p>

            <div className="flex items-center gap-4 text-sm">
              <Link to="/shop" className="text-[rgb(var(--muted-foreground))] hover:text-primary transition-colors">
                Shop
              </Link>
              <Link to="/track" className="text-[rgb(var(--muted-foreground))] hover:text-primary transition-colors">
                Track
              </Link>
              <Link to="/more" className="text-[rgb(var(--muted-foreground))] hover:text-primary transition-colors">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}


function PromoHome({ promo }) {
  const primary = promo.themePrimary || '#0d9488'
  const accent = promo.themeAccent || '#fbbf24'

  return (
    <div className="w-full">
      <section
        className="relative overflow-hidden text-white"
        style={{
          background: `linear-gradient(135deg, ${primary} 0%, ${primary}dd 50%, ${primary}99 100%)`,
        }}
      >
        {promo.heroImage && (
          <div className="absolute inset-0">
            <img
              src={promo.heroImage}
              alt=""
              className="w-full h-full object-cover opacity-25"
            />
            <div
              className="absolute inset-0"
              style={{ background: `linear-gradient(135deg, ${primary}cc, ${primary}99)` }}
            />
          </div>
        )}

        <div className="container mx-auto px-4 py-14 md:py-24 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            {promo.badgeText && (
              <div
                className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-6 text-sm font-bold text-black"
                style={{ background: accent }}
              >
                {promo.badgeText}
              </div>
            )}

            <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-4">
              {promo.headline || 'Special Offer'}
            </h1>

            {promo.subheadline && (
              <p className="text-lg md:text-xl font-medium mb-4" style={{ color: accent }}>
                {promo.subheadline}
              </p>
            )}

            {promo.description && (
              <p className="text-base md:text-lg text-white/90 mb-6 max-w-2xl mx-auto leading-relaxed">
                {promo.description}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
              {promo.freeDelivery && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 text-sm font-medium">
                  <Truck className="w-4 h-4" /> Free Delivery
                </span>
              )}
              {promo.discountPercent > 0 && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 text-sm font-medium">
                  <Percent className="w-4 h-4" /> {promo.discountPercent}% Off
                </span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
              <Link
                to={promo.primaryCtaUrl || '/shop'}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 font-semibold text-base px-7 py-3.5 rounded-2xl transition-all shadow-lg text-black"
                style={{ background: accent }}
              >
                <Store className="w-5 h-5" />
                {promo.primaryCtaText || 'Shop Now'}
              </Link>
              <Link
                to={promo.secondaryCtaUrl || '/shop-list'}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white font-semibold text-base px-7 py-3.5 rounded-2xl border border-white/20"
              >
                <ShoppingBag className="w-5 h-5" />
                {promo.secondaryCtaText || 'Make Your List'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {(promo.sections || []).length > 0 && (
        <section className="container mx-auto px-4 py-12 space-y-8">
          {promo.sections
            .slice()
            .sort((a, b) => (a.order || 0) - (b.order || 0))
            .map((section) => (
              <div
                key={section.id}
                className="rounded-2xl border border-[rgb(var(--border))] p-6"
                style={{
                  backgroundColor: section.backgroundColor || undefined,
                  color: section.textColor || undefined,
                }}
              >
                {section.title && (
                  <h2 className="font-heading text-xl font-bold mb-2">{section.title}</h2>
                )}
                {section.subtitle && (
                  <p className="text-sm text-[rgb(var(--muted-foreground))] mb-2">{section.subtitle}</p>
                )}
                {section.body && <p className="text-sm leading-relaxed mb-4">{section.body}</p>}
                {section.imageUrl && (
                  <img
                    src={section.imageUrl}
                    alt=""
                    className="w-full max-h-64 object-cover rounded-xl mb-4"
                  />
                )}
                {section.buttonText && (
                  <Link
                    to={section.buttonUrl || '/shop'}
                    className="inline-flex items-center gap-1 px-5 py-2.5 rounded-xl text-white text-sm font-semibold"
                    style={{ background: section.buttonColor || primary }}
                  >
                    {section.buttonText}
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            ))}
        </section>
      )}

      <section className="container mx-auto px-4 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: CheckCircle2, text: 'Promo prices applied at checkout' },
            { icon: Truck, text: promo.freeDelivery ? 'Free delivery enabled' : 'Fast delivery' },
            { icon: ShieldCheck, text: 'Trusted market errands' },
          ].map((item) => (
            <div
              key={item.text}
              className="flex items-center gap-3 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-4"
            >
              <item.icon className="w-5 h-5 text-primary shrink-0" />
              <p className="text-sm font-medium">{item.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default function HomePage() {
  const [promo, setPromo] = useState(null)
  const [loaded, setLoaded] = useState(false)
  const setFreeDelivery = useSettingsStore((s) => s.setFreeDelivery)
  const setDeliveryPercentage = useSettingsStore((s) => s.setDeliveryPercentage)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const data = await api.getActiveLanding()
        if (cancelled) return
        if (data.promo) {
          setPromo(data.promo)
          if (data.promo.freeDelivery) {
            setFreeDelivery(true)
          }
          if (
            data.promo.deliveryPercentageOverride !== null &&
            data.promo.deliveryPercentageOverride !== undefined
          ) {
            setDeliveryPercentage(Number(data.promo.deliveryPercentageOverride))
          }
        } else {
          setPromo(null)
        }
      } catch {
        if (!cancelled) setPromo(null)
      } finally {
        if (!cancelled) setLoaded(true)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [setFreeDelivery, setDeliveryPercentage])

  if (!loaded) {
    return (
      <div className="container mx-auto px-4 py-20 text-center text-[rgb(var(--muted-foreground))]">
        Loading...
      </div>
    )
  }

  if (promo) {
    return <PromoHome promo={promo} />
  }

  return <NormalHome />
}
