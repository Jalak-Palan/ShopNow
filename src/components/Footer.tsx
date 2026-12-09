import Link from "next/link";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <strong>ShopNow</strong>
          <p>
            Your full-stack storefront for electronics, fashion, beauty, home
            living, and everyday essentials with Cash on Delivery.
          </p>
        </div>

        <div className="footer-col">
          <h4>Shop</h4>
          <ul>
            <li><Link href="/products">All Products</Link></li>
            <li><Link href="/categories">Categories</Link></li>
            <li><Link href="/cart">Shopping Cart</Link></li>
            <li><Link href="/wishlist">Wishlist</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Account</h4>
          <ul>
            <li><Link href="/orders">My Orders</Link></li>
            <li><Link href="/account">Account</Link></li>
            <li><Link href="/login">Log In</Link></li>
            <li><Link href="/register">Register</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Company</h4>
          <ul>
            <li><Link href="/about">About Us</Link></li>
            <li><Link href="/contact">Contact Us</Link></li>
            <li><Link href="/terms">Terms &amp; Policies</Link></li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        &copy; {new Date().getFullYear()} ShopNow. All rights reserved.
      </div>
    </footer>
  );
}
