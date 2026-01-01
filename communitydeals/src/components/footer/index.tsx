import './style.css';
import Script from 'next/script';

function Footer() {
  return (
    <footer className="footer">
      <p className="footer-text">&copy; 2024 SySavings. All rights reserved.</p>

      {/* Google Analytics script using next/script */}
      <Script
        src="https://www.googletagmanager.com/gtag/js?id=G-SC96TFCQFN"
        strategy="afterInteractive"
      ></Script>
      <Script
        id="google-analytics"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-SC96TFCQFN');
          `,
        }}
      />
    </footer>
  );
}

export default Footer;