
function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-content">
        <div className="footer-brand">
          <h2>De-Luke-s Hair</h2>
          <p>
            Your beauty, our passion. Experience quality hair care
            and personalized salon services.
          </p>
        </div>

        <div className="footer-contact">
          <h3>Contact Us</h3>
          <p>Email: delukeshair@gmail.com</p>
          <p>Phone: +63 9XX XXX XXXX</p>
          <p>Location: Bulan, Sorsogon</p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} De-Luke-s Hair. All rights reserved.
        </p>
      </div>
    </footer>
  )
}

export default Footer
