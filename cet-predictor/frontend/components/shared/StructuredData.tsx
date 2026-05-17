export default function StructuredData() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "CET Predictor",
    description:
      "Free MHT-CET college predictor for Maharashtra engineering aspirants. Get instant predictions based on percentile and category.",
    url: "https://cetpredictor.in",
    applicationCategory: "EducationApplication",
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
    },
    author: {
      "@type": "Organization",
      name: "CET Predictor",
    },
    keywords: "MHT CET, college predictor, Maharashtra engineering, CAP round cutoff",
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
