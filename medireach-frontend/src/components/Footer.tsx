import { MapPin, Mail, Phone } from "lucide-react";
import {
  FaYoutube,
  FaInstagram,
  FaFacebook,
  FaWhatsapp,
} from "react-icons/fa";

interface FooterLink {
  label: string;
  href: string;
}

const quickLinks: FooterLink[] = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
  { label: "Login", href: "/login" },
];

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">

        {/* Brand Section */}
        <div className="footer-brand">
          <a href="/" className="footer-logo">
            <span className="footer-logo-mark">M</span>
            <span>MediReach</span>
          </a>

          <p className="footer-description">
            MediReach is a digital platform that connects medicine donors
            with NGOs and clinics to make medicine redistribution safer,
            easier, and more efficient.
          </p>

          <div className="footer-socials">
            <a href="#" aria-label="YouTube">
              <FaYoutube />
            </a>

            <a href="#" aria-label="Instagram">
              <FaInstagram />
            </a>

            <a href="#" aria-label="Facebook">
              <FaFacebook />
            </a>

            <a href="#" aria-label="WhatsApp">
              <FaWhatsapp />
            </a>
          </div>
        </div>

        {/* Registration / Contact Section */}
        <div className="footer-registration">
          <h3>Get Involved</h3>

          <p>
            Help us give unused medicines a second chance by connecting
            surplus medicines with organizations that need them.
          </p>

          <div className="footer-contact-item">
            <MapPin size={18} />
            <span>India</span>
          </div>

          <div className="footer-contact-item">
            <Mail size={18} />
            <span>support@medireach.com</span>
          </div>

          <div className="footer-contact-item">
            <Phone size={18} />
            <span>+91 97042 18893</span>
          </div>
        </div>

        {/* Quick Links - At the End */}
        <div className="footer-links">
          <h3>Quick Links</h3>

          <ul>
            {quickLinks.map((link) => (
              <li key={link.label}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} MediReach. All rights reserved.
        </p>

        <p>
          Where Every Medicine Finds a Purpose.
        </p>
      </div>

      <style>{`
        .footer {
          background: #fff7f9;
          border-top: 1px solid #eadfe2;
          color: #3f2931;
          padding: 55px 7% 0;
        }

        .footer-container {
          max-width: 1200px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1.4fr 1fr 0.7fr;
          gap: 60px;
          padding-bottom: 45px;
        }

        .footer-brand {
          max-width: 400px;
        }

        .footer-logo {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 18px;
          font-size: 22px;
          font-weight: 700;
          color: #3f2931;
          text-decoration: none;
        }

        .footer-logo-mark {
          width: 34px;
          height: 34px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #a92d52;
          color: white;
          font-size: 16px;
        }

        .footer-description {
          font-size: 14px;
          line-height: 1.8;
          color: #6b555d;
          margin: 0 0 22px;
        }

        .footer-socials {
          display: flex;
          gap: 12px;
        }

        .footer-socials a {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f3e2e7;
          color: #a92d52;
          text-decoration: none;
          transition: 0.25s ease;
        }

        .footer-socials a:hover {
          background: #a92d52;
          color: white;
          transform: translateY(-2px);
        }

        .footer-registration h3,
        .footer-links h3 {
          font-size: 18px;
          margin: 8px 0 18px;
          color: #3f2931;
        }

        .footer-registration p {
          color: #6b555d;
          font-size: 14px;
          line-height: 1.7;
          margin-bottom: 20px;
        }

        .footer-contact-item {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 12px 0;
          color: #6b555d;
          font-size: 14px;
        }

        .footer-contact-item svg {
          color: #a92d52;
          flex-shrink: 0;
        }

        .footer-links ul {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .footer-links li {
          margin-bottom: 12px;
        }

        .footer-links a {
          color: #6b555d;
          text-decoration: none;
          font-size: 14px;
          transition: 0.2s ease;
        }

        .footer-links a:hover {
          color: #a92d52;
          padding-left: 4px;
        }

        .footer-bottom {
          border-top: 1px solid #eadfe2;
          min-height: 65px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          color: #806c73;
          font-size: 12px;
        }

        .footer-bottom p {
          margin: 0;
        }

        @media (max-width: 800px) {
          .footer-container {
            grid-template-columns: 1fr 1fr;
            gap: 35px;
          }

          .footer-brand {
            grid-column: 1 / -1;
            max-width: 100%;
          }
        }

        @media (max-width: 550px) {
          .footer {
            padding: 40px 6% 0;
          }

          .footer-container {
            grid-template-columns: 1fr;
            gap: 30px;
          }

          .footer-brand {
            grid-column: auto;
          }

          .footer-bottom {
            flex-direction: column;
            justify-content: center;
            text-align: center;
            padding: 18px 0;
          }
        }
      `}</style>
    </footer>
  );
};

export default Footer;