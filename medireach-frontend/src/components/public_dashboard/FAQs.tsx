import React, { useState } from "react";
import {
  ChevronDown,
  HelpCircle,
  ShieldCheck,
  HeartHandshake,
} from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
}

const faqGroups: {
  title: string;
  icon: React.ElementType;
  items: FAQItem[];
}[] = [
  {
    title: "About MediReach",
    icon: HelpCircle,
    items: [
      {
        question: "What is MediReach?",
        answer:
          "MediReach is a medicine redistribution platform that helps connect usable medicine donations with verified organizations such as NGOs and clinics that can support communities in need.",
      },
      {
        question: "What is the purpose of MediReach?",
        answer:
          "The purpose of MediReach is to reduce medicine wastage and create a transparent route through which usable medicines can move from donors to verified organizations and ultimately to communities.",
      },
      {
        question: "Who can use MediReach?",
        answer:
          "MediReach supports different participants in the redistribution process, including donors, verified NGOs and clinics, verifiers and administrators.",
      },
    ],
  },
  {
    title: "For Donors",
    icon: HeartHandshake,
    items: [
      {
        question: "How can I donate medicine?",
        answer:
          "After registering as a donor, you can submit medicine details through the donation flow. The medicine information is reviewed through the verification process before it becomes available to eligible organizations.",
      },
      {
        question: "What happens after I submit a donation?",
        answer:
          "Your donation enters the verification process. A verifier reviews the submitted information and, once approved, the donation can become available to eligible NGOs and clinics.",
      },
      {
        question: "Can I track my donation?",
        answer:
          "MediReach maintains donation status information so that the movement of a donation through the platform can be tracked.",
      },
    ],
  },
  {
    title: "For NGOs and Clinics",
    icon: ShieldCheck,
    items: [
      {
        question: "How can an NGO or clinic join MediReach?",
        answer:
          "An organization can register through the NGO/Clinic registration process. The organization then goes through the required verification and approval process before accessing NGO/Clinic functionality.",
      },
      {
        question: "Can NGOs post medicine requirements?",
        answer:
          "Yes. Verified NGOs and clinics can create medicine requirements by providing information such as medicine name, category, quantity and priority.",
      },
      {
        question: "How do NGOs find available donations?",
        answer:
          "After verification, NGOs and clinics can view approved medicine donations that are available on the platform and can take the appropriate action based on their requirements.",
      },
    ],
  },
  {
    title: "Verification & Trust",
    icon: ShieldCheck,
    items: [
      {
        question: "Why does MediReach have a verification process?",
        answer:
          "Verification helps ensure that medicine donations and participating organizations are reviewed before they take part in the redistribution flow.",
      },
      {
        question: "Who verifies medicine donations?",
        answer:
          "Registered verifiers are responsible for reviewing submitted medicine donations and approving or rejecting them according to the platform's verification process.",
      },
      {
        question: "Why are NGOs and clinics verified?",
        answer:
          "Organization verification helps MediReach maintain a trusted network of eligible partner organizations that can receive and distribute donated medicines.",
      },
    ],
  },
];

const FAQs: React.FC = () => {
  const [openQuestion, setOpenQuestion] =
    useState<string | null>(null);

  const toggleQuestion = (question: string) => {
    setOpenQuestion((current) =>
      current === question ? null : question
    );
  };

  return (
    <div className="faq-page" id="faqs">
      {/* HERO */}
      <section className="faq-hero">
        <div className="faq-hero-inner">
          <p className="eyebrow">FREQUENTLY ASKED QUESTIONS</p>

          <h1>
            Questions?
            <br />
            We've got answers.
          </h1>

          <p>
            Learn more about MediReach, medicine donations, verification and
            how NGOs and clinics participate in the redistribution process.
          </p>
        </div>
      </section>

      {/* FAQ CONTENT */}
      <main className="faq-content">
        {faqGroups.map((group) => {
          const GroupIcon = group.icon;

          return (
            <section className="faq-group" key={group.title}>
              <div className="group-heading">
                <div className="group-icon">
                  <GroupIcon size={18} />
                </div>

                <h2>{group.title}</h2>
              </div>

              <div className="faq-list">
                {group.items.map((item) => {
                  const isOpen =
                    openQuestion === item.question;

                  return (
                    <div
                      className={
                        isOpen
                          ? "faq-item open"
                          : "faq-item"
                      }
                      key={item.question}
                    >
                      <button
                        className="faq-question"
                        onClick={() =>
                          toggleQuestion(item.question)
                        }
                        aria-expanded={isOpen}
                      >
                        <span>{item.question}</span>

                        <ChevronDown
                          size={16}
                          className={
                            isOpen
                              ? "chevron rotated"
                              : "chevron"
                          }
                        />
                      </button>

                      {isOpen && (
                        <div className="faq-answer">
                          <p>{item.answer}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </main>

      {/* BOTTOM CTA */}
      <section className="faq-bottom">
        <div className="faq-bottom-card">
          <p className="eyebrow">STILL HAVE QUESTIONS?</p>

          <h2>We're here to help.</h2>

          <p>
            If you need more information about MediReach or the
            redistribution process, get in touch with us.
          </p>

          <a href="/contact" className="contact-button">
            Contact Us
          </a>
        </div>
      </section>

      <style>{`
        * {
          box-sizing: border-box;
        }

        .faq-page {
          min-height: 100vh;
          background: #fcf4f1;
          color: #3f2931;
          font-family: inherit;
        }

        .faq-hero {
          border-bottom: 1px solid #eadfe2;
          background: #fff8f7;
        }

        .faq-hero-inner {
          max-width: 1100px;
          margin: 0 auto;
          padding: 70px 30px 65px;
        }

        .eyebrow {
          margin: 0 0 12px;
          color: #b21f4b;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.14em;
        }

        .faq-hero h1 {
          margin: 0;
          font-size: 48px;
          line-height: 1.08;
          font-weight: 800;
          letter-spacing: -0.025em;
        }

        .faq-hero p:last-child {
          max-width: 620px;
          margin: 18px 0 0;
          color: #806d75;
          font-size: 13px;
          line-height: 1.8;
        }

        .faq-content {
          max-width: 950px;
          margin: 0 auto;
          padding: 55px 25px 30px;
        }

        .faq-group {
          margin-bottom: 45px;
        }

        .group-heading {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 13px;
        }

        .group-icon {
          width: 34px;
          height: 34px;
          border-radius: 8px;
          background: #f9e9ee;
          color: #b21f4b;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .group-heading h2 {
          margin: 0;
          color: #3f2931;
          font-size: 17px;
          font-weight: 800;
        }

        .faq-list {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .faq-item {
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 9px;
          overflow: hidden;
        }

        .faq-item.open {
          border-color: #e2c7cf;
        }

        .faq-question {
          width: 100%;
          border: none;
          background: transparent;
          color: #4a353d;
          padding: 17px 18px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          text-align: left;
          font-family: inherit;
          font-size: 11px;
          font-weight: 750;
          cursor: pointer;
        }

        .faq-question:hover {
          color: #b21f4b;
        }

        .chevron {
          flex-shrink: 0;
          color: #a8959d;
          transition: transform 0.2s ease;
        }

        .chevron.rotated {
          transform: rotate(180deg);
          color: #b21f4b;
        }

        .faq-answer {
          padding: 0 18px 18px;
        }

        .faq-answer p {
          max-width: 800px;
          margin: 0;
          color: #806d75;
          font-size: 10px;
          line-height: 1.8;
        }

        .faq-bottom {
          padding: 30px 25px 80px;
        }

        .faq-bottom-card {
          max-width: 950px;
          margin: 0 auto;
          padding: 45px 30px;
          border-radius: 12px;
          background: #b21f4b;
          color: white;
          text-align: center;
        }

        .faq-bottom-card .eyebrow {
          color: #fbe6ec;
        }

        .faq-bottom-card h2 {
          margin: 0;
          font-size: 28px;
          font-weight: 800;
        }

        .faq-bottom-card > p:not(.eyebrow) {
          max-width: 550px;
          margin: 10px auto 20px;
          color: #f9e9ee;
          font-size: 10px;
          line-height: 1.7;
        }

        .contact-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 10px 17px;
          border-radius: 7px;
          background: white;
          color: #b21f4b;
          text-decoration: none;
          font-family: inherit;
          font-size: 9px;
          font-weight: 800;
        }

        @media (max-width: 600px) {
          .faq-hero-inner {
            padding: 50px 20px;
          }

          .faq-hero h1 {
            font-size: 36px;
          }

          .faq-content {
            padding-left: 15px;
            padding-right: 15px;
          }

          .faq-question {
            padding: 15px;
            font-size: 10px;
          }

          .faq-answer {
            padding: 0 15px 15px;
          }

          .faq-bottom {
            padding-left: 15px;
            padding-right: 15px;
          }
        }
      `}</style>
    </div>
  );
};

export default FAQs;