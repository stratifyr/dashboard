import type { Metadata } from "next";

import {
  LegalPage,
  LegalSection,
} from "@/components/marketing/legal-page";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The terms that govern your use of Stratifyr's portfolio construction and analytics tools.",
};

const updated = "3 December 2026";

const sections = [
  { id: "overview", title: "Overview" },
  { id: "acceptance", title: "Acceptance" },
  { id: "eligibility", title: "Eligibility and accounts" },
  { id: "service", title: "What Stratifyr does" },
  { id: "no-advice", title: "No investment advice" },
  { id: "broker", title: "Broker connections" },
  { id: "market-data", title: "Market data" },
  { id: "responsibilities", title: "Your responsibilities" },
  { id: "acceptable-use", title: "Acceptable use" },
  { id: "fees", title: "Fees" },
  { id: "intellectual-property", title: "Intellectual property" },
  { id: "availability", title: "Availability and changes" },
  { id: "disclaimers", title: "Disclaimers" },
  { id: "liability", title: "Limitation of liability" },
  { id: "termination", title: "Suspension and termination" },
  { id: "governing-law", title: "Governing law" },
  { id: "contact", title: "Contact" },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      description="These terms govern your access to and use of Stratifyr. Please read them before creating an account or connecting a broker."
      updated={updated}
      sections={sections}
    >
      <LegalSection id="overview" title="Overview">
        <p>
          Stratifyr is a portfolio construction and analytics product. These
          terms form an agreement between you and Stratifyr for your use of the
          product, the website, and any related services we make available
          (together, the <strong>Service</strong>).
        </p>
        <p>
          If you use the Service on behalf of a company or another person, you
          confirm that you are authorised to accept these terms for them.
        </p>
      </LegalSection>

      <LegalSection id="acceptance" title="Acceptance">
        <p>
          By creating an account, signing in, or using the Service, you agree
          to these terms. If you do not agree, do not use the Service. If you
          are under 18, you may not use the Service.
        </p>
      </LegalSection>

      <LegalSection id="eligibility" title="Eligibility and accounts">
        <ul>
          <li>
            You must provide accurate information and keep it up to date.
          </li>
          <li>
            You are responsible for activity under your account and for keeping
            your credentials secure.
          </li>
          <li>
            Tell us promptly if you believe your account or a connected broker
            account has been compromised.
          </li>
          <li>
            We may require additional verification before enabling certain
            features, including broker connections.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="service" title="What Stratifyr does">
        <p>
          Stratifyr helps you define portfolio rules, test them against
          historical data, inspect allocations and holdings, and compare target
          and actual weights. The Service is a tool for research and record
          keeping.
        </p>
        <p>
          We may add, change, or remove features over time. Some features may be
          released in beta and may be less reliable or change without notice.
        </p>
      </LegalSection>

      <LegalSection id="no-advice" title="No investment advice">
        <p>
          <strong>
            Stratifyr does not provide investment, legal, tax, or accounting
            advice, and does not recommend buying or selling any security.
          </strong>{" "}
          Any rules, scores, backtests, allocations, or other output shown in
          the Service are informational tools generated from the inputs you
          provide and from third-party data.
        </p>
        <p>
          You are solely responsible for your investment decisions. Past
          performance, backtested or otherwise, does not guarantee future
          results. Investing involves risk, including the loss of principal.
        </p>
      </LegalSection>

      <LegalSection id="broker" title="Broker connections">
        <p>
          If you connect a broker account, you authorise us to retrieve account
          and holdings information through the broker or a third-party
          integration. We do not execute trades on your behalf unless a feature
          explicitly says so and you separately authorise it.
        </p>
        <p>
          Broker connections are also subject to your broker&apos;s terms. We
          are not responsible for a broker&apos;s availability, accuracy, or
          actions.
        </p>
      </LegalSection>

      <LegalSection id="market-data" title="Market data">
        <p>
          Prices, indices, corporate actions, and other market information may
          come from exchanges and third-party providers. Data can be delayed,
          incomplete, or incorrect. You should verify any information before
          acting on it.
        </p>
        <p>
          You may not redistribute market data obtained through the Service
          unless your agreement with us or the relevant data provider allows
          it.
        </p>
      </LegalSection>

      <LegalSection id="responsibilities" title="Your responsibilities">
        <ul>
          <li>
            Use the Service only for lawful purposes and in line with
            applicable securities and data regulations.
          </li>
          <li>
            Review your rules and outputs before relying on them. You are
            responsible for the portfolios and orders you create.
          </li>
          <li>
            Keep your own records where required for tax, audit, or regulatory
            purposes.
          </li>
          <li>
            Do not use the Service to manipulate markets, mislead others, or
            violate a broker&apos;s or exchange&apos;s rules.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="acceptable-use" title="Acceptable use">
        <p>You agree not to:</p>
        <ul>
          <li>
            access the Service using automated means that place an unreasonable
            load on our systems, or attempt to bypass rate limits or access
            controls;
          </li>
          <li>
            reverse engineer, scrape, resell, or copy the Service except as
            permitted by law or by a written agreement with us;
          </li>
          <li>
            upload malicious code, interfere with other users, or attempt to
            gain unauthorised access to any account or system;
          </li>
          <li>
            use the Service to build a competing product from our data or
            output without permission.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="fees" title="Fees">
        <p>
          Some features may be free and others paid. If you subscribe to a paid
          plan, the price, billing cycle, and cancellation terms will be shown
          before you confirm. Unless required by law, fees are
          non-refundable.
        </p>
        <p>
          We may change prices with reasonable notice. Continued use after a
          price change means you accept the new price.
        </p>
      </LegalSection>

      <LegalSection id="intellectual-property" title="Intellectual property">
        <p>
          The Service, including its software, design, and content we create, is
          owned by Stratifyr or its licensors and is protected by applicable
          law. We grant you a limited, non-exclusive, non-transferable right to
          use the Service for your own internal purposes under these terms.
        </p>
        <p>
          You keep ownership of the rules, portfolio data, and other content
          you submit. You grant us the rights needed to host, process, and
          display that content so we can provide the Service.
        </p>
      </LegalSection>

      <LegalSection id="availability" title="Availability and changes">
        <p>
          We aim to keep the Service available, but we do not guarantee
          uninterrupted access. We may suspend access for maintenance, security,
          or legal reasons, and we may change or discontinue features.
        </p>
        <p>
          You are responsible for keeping your own copies of information you
          cannot afford to lose.
        </p>
      </LegalSection>

      <LegalSection id="disclaimers" title="Disclaimers">
        <p>
          The Service is provided on an &quot;as is&quot; and &quot;as
          available&quot; basis. To the extent permitted by law, we disclaim all
          warranties, express or implied, including warranties of
          merchantability, fitness for a particular purpose, accuracy, and
          non-infringement.
        </p>
        <p>
          We do not warrant that the Service will be error-free, secure, or
          suitable for your particular investment objectives.
        </p>
      </LegalSection>

      <LegalSection id="liability" title="Limitation of liability">
        <p>
          To the extent permitted by law, Stratifyr and its directors,
          employees, and service providers will not be liable for indirect,
          incidental, special, consequential, or punitive damages, or for lost
          profits, lost data, or trading losses, arising from your use of the
          Service.
        </p>
        <p>
          Our total liability for any claim relating to the Service will not
          exceed the greater of the amount you paid us in the twelve months
          before the claim or INR 5,000. Nothing in these terms limits liability
          that cannot be limited by law.
        </p>
      </LegalSection>

      <LegalSection id="termination" title="Suspension and termination">
        <p>
          You may stop using the Service at any time. We may suspend or
          terminate your access if you breach these terms, if required by law,
          or if your use creates a security or legal risk.
        </p>
        <p>
          On termination, your right to use the Service ends. Sections that by
          their nature should survive termination, including intellectual
          property, disclaimers, and liability, will continue to apply.
        </p>
      </LegalSection>

      <LegalSection id="governing-law" title="Governing law">
        <p>
          These terms are governed by the laws of India. You agree to submit to
          the exclusive jurisdiction of the courts of competent jurisdiction in
          India for disputes arising out of or relating to these terms or the
          Service.
        </p>
        <p>
          Before starting a formal dispute, please contact us so we can try to
          resolve the issue informally.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="Contact">
        <p>
          Questions about these terms can be sent to{" "}
          <a href="mailto:info@stratifyr.in">info@stratifyr.in</a>. We may update
          these terms from time to time and will post the updated version with a
          new effective date.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
