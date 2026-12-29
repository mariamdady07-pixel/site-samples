/* Divine sample site — configuration
   كل حاجة قابلة للتغيير من هنا. مفيش أي مفاتيح أو بيانات دفع حقيقية في الملف ده. */
window.DIVINE_CONFIG = {
  brand: "Divine",
  currency: "EGP",
  instagram: "divineboutique.eg",
  instagramDmUrl: "https://ig.me/m/divineboutique.eg",
  whatsappNumber: "",        // فاضي: البراند مش ناشر رقم واتساب
  phone: ["+2035850360", "+2034272196"],

  /* ====== الدفع ======
     لتوصيل بوابة (Paymob / Fawry / Kashier / Tap) عدّل الحقول دي بس:
     1) enabled: true
     2) gateway: اسم البوابة
     3) publicKey: المفتاح العام من لوحة البوابة (مش السري)
     4) merchantId: رقم التاجر لو البوابة بتطلبه
     5) checkout(order) في index.html — دالة واحدة بس هي اللي بتفتح البوابة
     مفيش أي مفتاح حقيقي هنا. */
  payment: {
    enabled: false,
    gateway: "",
    publicKey: "",
    merchantId: "",
    currency: "EGP",
    card: {
      label: "Card (Visa / Mastercard)",
      note: "Coming soon — online card payment is not live yet."
    },
    wallet: {
      enabled: true,
      label: "E-wallet (Vodafone Cash / InstaPay)",
      vodafoneCash: "",       // رقم محفظة التاجر
      instapay: ""            // عنوان إنستاباي للتاجر
    },
    cod: { enabled: true, label: "Cash on delivery" }
  },
  shipping: { note: "Delivery all over Egypt. Shipping cost confirmed by the boutique." }
};
