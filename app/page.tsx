import OrderForm from "@/components/OrderForm";
export default function Home() {
 return <main className="wrap">
  <header className="hero">
   <div className="eyebrow">Fresh • Vegetarian • Homemade</div>
   <h1>Sarita's Kitchen</h1>
   <p>Ghar ka khana, delivered to your desk</p>
   <p>Made with care by Sarita, for your everyday lunch.</p>
   <a className="btn" href="#order">Order now</a>
  </header>
  <section className="section menu">
   <div className="eyebrow" style={{color:"#b7651c"}}>Today's menu</div><h2>A comforting ghar-ka-khana thali</h2>
   <ul><li>Dal Tadka</li><li>Jeera Rice</li><li>Aloo Gobi</li><li>3 Phulkas</li><li>Fresh Salad</li><li>Curd</li></ul>
   <p className="muted">Lunch delivery: Monday to Saturday, 12:00 PM – 1:30 PM.</p>
  </section>
  <section className="section"><h2>Simple lunch plans</h2><div className="plan-grid">
   <div className="plan"><b>Trial Day</b><div className="price">₹120</div><small>One lunch</small></div>
   <div className="plan"><b>Weekly</b><div className="price">₹660</div><small>6 lunches</small></div>
   <div className="plan"><b>Monthly</b><div className="price">₹2,600</div><small>26 lunches</small></div>
  </div></section>
  <section className="section" id="order"><h2>Place your order</h2><OrderForm /></section>
  <footer className="section muted">Sarita's Kitchen • Mumbai, Maharashtra • Lunch made with love.</footer>
 </main>;
}
