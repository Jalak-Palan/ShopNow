export default function Footer() {
  return (
    <footer className="footer">
      <p>© {new Date().getFullYear()} ShopNow. All rights reserved.</p>
      <p style={{ marginTop: "6px" }}>
        <a href="/contact">Contact</a>
        <a href="#">Privacy</a>
        <a href="#">Terms</a>
      </p>
    </footer>
  );
}
