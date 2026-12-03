import React from "react";

interface AuthLayoutProps {
  children: React.ReactNode;
  eyebrow: string; 
  title: string;
  description: string;
  image: string;
  stats?: string[]; 
}

function AuthLayout({
  children,
  eyebrow,
  title,
  description,
  image,
  stats,
}: AuthLayoutProps) {
  return (
    <div className="auth-page">

      {/* LEFT SIDE */}
      <div
        className="auth-image"
        style={{ backgroundImage: `url(${image})` }}
      >
        <div className="auth-overlay"></div>

        <div className="auth-brand">
          <div className="brand-icon">+</div>
          <span>MediReach</span>
        </div>

        <div className="auth-story">
          <p>{eyebrow}</p>

          <h2>{title}</h2>

          <span>{description}</span>

          {stats && (
            <div className="auth-stats">
              {stats.map((stat, index) => (
                <div className="auth-stat" key={index}>
                  {stat}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="auth-content">
        {children}
      </div>

      <style>{`
        * {
          box-sizing: border-box;
        }

        .auth-page {
          min-height: 100vh;
          display: flex;
          background: #fbf4f1;
          color: #321c27;
          font-family: Arial, sans-serif;
        }

        .auth-image {
          width: 43%;
          min-height: 100vh;
          background-size: cover;
          background-position: center;
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 42px;
          color: white;
          overflow: hidden;
        }

        .auth-overlay {
          position: absolute;
          inset: 0;
          background:
            linear-gradient(
              to bottom,
              rgba(40, 15, 25, 0.10),
              rgba(40, 15, 25, 0.82)
            );
        }

        .auth-brand,
        .auth-story {
          position: relative;
          z-index: 2;
        }

        .auth-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 23px;
          font-weight: 700;
        }

        .brand-icon {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          background: #a51f48;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 30px;
          font-weight: 400;
        }

        .auth-story {
          max-width: 540px;
        }

        .auth-story p {
          margin: 0 0 16px;
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 1px;
          color: #f4d8df;
        }

        .auth-story h2 {
          font-size: 38px;
          line-height: 1.15;
          margin: 0 0 18px;
          color: white;
        }

        .auth-story > span {
          display: block;
          font-size: 16px;
          line-height: 1.6;
          color: #f6e9ed;
        }

        .auth-stats {
          display: flex;
          gap: 12px;
          margin-top: 24px;
          flex-wrap: wrap;
        }

        .auth-stat {
          border: 1px solid rgba(255,255,255,0.45);
          border-radius: 30px;
          padding: 9px 16px;
          font-size: 13px;
        }

        .auth-content {
          width: 57%;
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px;
        }

        @media (max-width: 900px) {
          .auth-page {
            flex-direction: column;
          }

          .auth-image {
            width: 100%;
            min-height: 300px;
            padding: 30px;
          }

          .auth-content {
            width: 100%;
            min-height: auto;
            padding: 30px 20px;
          }

          .auth-story h2 {
            font-size: 30px;
          }
        }
      `}</style>
    </div>
  );
}

export default AuthLayout;