window.shopConfig = {
  name: "Chirva Barber",
  // Numero de WhatsApp del negocio (formato: codigo pais + numero, sin +)
  // Ejemplo Colombia: 573001234567
  whatsappPhone: "573001234567",
  address: "Bogota, Colombia",
  // PIN para acceder al panel de administrador
  adminPin: "1234"
};

window.storeSections = [
  {
    id: "grooming",
    title: "Grooming diario",
    description: "Productos para fijacion, limpieza y cuidado diario recomendados por la barberia.",
    products: [
      {
        name: "Cera mate premium",
        description: "Fijacion alta, textura natural y acabado limpio sin brillo pesado.",
        price: "$38.000 COP",
        image: "https://images.unsplash.com/photo-1621607512214-68297480165e?auto=format&fit=crop&w=900&q=80",
        badge: "Top ventas"
      },
      {
        name: "Pomada brillo medio",
        description: "Control elegante para peinados clasicos, laterales definidos y acabado pulido.",
        price: "$34.000 COP",
        image: "https://images.unsplash.com/photo-1594736797933-d0d4f17e61c4?auto=format&fit=crop&w=900&q=80",
        badge: "Clasico"
      },
      {
        name: "After shave",
        description: "Calma, hidrata y reduce irritacion despues del perfilado.",
        price: "$26.000 COP",
        image: "https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=900&q=80",
        badge: "Esencial"
      },
      {
        name: "Shampoo para barba",
        description: "Limpieza suave para uso diario sin resecar la piel.",
        price: "$29.000 COP",
        image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=900&q=80",
        badge: "Daily care"
      }
    ]
  },
  {
    id: "ropa",
    title: "Ropa y estilo",
    description: "Prendas y piezas de marca para extender la identidad de Chirva Barber fuera del local.",
    products: [
      {
        name: "Camiseta oversized",
        description: "Corte amplio, algodon pesado y look urbano de marca.",
        price: "$79.000 COP",
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80",
        badge: "Streetwear"
      },
      {
        name: "Hoodie premium",
        description: "Tela gruesa, caida limpia y presencia fuerte para clima fresco.",
        price: "$149.000 COP",
        image: "https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=900&q=80",
        badge: "Nuevo drop"
      },
      {
        name: "Gorra bordada",
        description: "Accesorio de marca para completar el look diario.",
        price: "$65.000 COP",
        image: "https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&w=900&q=80",
        badge: "Popular"
      }
    ]
  },
  {
    id: "accesorios",
    title: "Accesorios y extras",
    description: "Productos complementarios para clientes que quieren llevarse algo mas que el corte.",
    products: [
      {
        name: "Peine de bolsillo",
        description: "Compacto, elegante y facil de llevar para retoques rapidos.",
        price: "$22.000 COP",
        image: "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=900&q=80",
        badge: "Daily"
      },
      {
        name: "Neceser de viaje",
        description: "Organiza productos de grooming y accesorios de forma limpia.",
        price: "$54.000 COP",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
        badge: "Travel"
      },
      {
        name: "Toalla premium",
        description: "Textura suave y look de barberia para uso personal.",
        price: "$39.000 COP",
        image: "https://images.unsplash.com/photo-1616627457334-4f67c0f3fa54?auto=format&fit=crop&w=900&q=80",
        badge: "Studio"
      }
    ]
  }
];
