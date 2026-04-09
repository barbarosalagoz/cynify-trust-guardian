import LegalPage from "@/components/LegalPage";

const deliverySections = [
  { type: "intro" as const },
  { type: "list" as const, titleKey: "noShippingTitle", descKey: "noShippingDesc", listKeys: ["noShippingList.0", "noShippingList.1", "noShippingList.2", "noShippingList.3", "noShippingList.4"] },
  { type: "list" as const, titleKey: "timelineTitle", descKey: "timelineDesc", listKeys: ["timelineList.0", "timelineList.1", "timelineList.2"] },
  { type: "list" as const, titleKey: "refundTitle", descKey: "refundDesc", listKeys: ["refundList.0", "refundList.1", "refundList.2", "refundList.3"] },
  { type: "section" as const, titleKey: "supportTitle", descKey: "supportDesc" },
];

const DeliveryRefundPage = () => <LegalPage prefix="delivery" sections={deliverySections} />;
export default DeliveryRefundPage;
