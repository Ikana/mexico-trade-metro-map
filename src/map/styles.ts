interface RouteStyle {
  color: string;
  name: { en: string; es: string };
  desc: { en: string; es: string };
}

// The land and sea services with matching hues are distinguished by dashes.
export const routeStyles: Record<string, RouteStyle> = {
  "linea-roja": {
    color: "#d40000",
    name: { en: "Roja / NAFTA Spine", es: "Roja / Eje TLCAN" },
    desc: {
      en: "North–south highway spine linking Nuevo Laredo with Monterrey, the Bajío, and CDMX.",
      es: "Eje carretero norte–sur que conecta Nuevo Laredo con Monterrey, el Bajío y CDMX.",
    },
  },
  "linea-azul": {
    color: "#0877c4",
    name: { en: "Azul / Bajío Express", es: "Azul / Expreso Bajío" },
    desc: {
      en: "High-density manufacturing corridor connecting Guadalajara through the Bajío industrial belt to Aguascalientes.",
      es: "Corredor manufacturero de alta densidad que conecta Guadalajara con el cinturón industrial del Bajío y Aguascalientes.",
    },
  },
  "linea-verde": {
    color: "#008750",
    name: { en: "Verde / Pacific Gateway", es: "Verde / Puerta del Pacífico" },
    desc: {
      en: "Connects central Mexico and Guadalajara to the Pacific container ports of Manzanillo and Lázaro Cárdenas.",
      es: "Conecta el centro de México y Guadalajara con los puertos de Manzanillo y Lázaro Cárdenas.",
    },
  },
  "linea-amarilla": {
    color: "#f8d400",
    name: { en: "Amarilla / Gulf Corridor", es: "Amarilla / Corredor del Golfo" },
    desc: {
      en: "Northeastern industrial and energy corridor linking Monterrey to Tamaulipas border crossings and Altamira port.",
      es: "Corredor industrial y energético del noreste que une Monterrey con los cruces de Tamaulipas y el puerto de Altamira.",
    },
  },
  "linea-morada": {
    color: "#910095",
    name: { en: "Morada / Interoceanic", es: "Morada / Interoceánico" },
    desc: {
      en: "Isthmus of Tehuantepec rail-port bridge connecting the Gulf of Mexico to the Pacific Ocean.",
      es: "Puente ferro-portuario del Istmo de Tehuantepec que conecta el Golfo de México con el Océano Pacífico.",
    },
  },
  "linea-naranja": {
    color: "#f28b22",
    name: { en: "Naranja / Western Border", es: "Naranja / Frontera Occidental" },
    desc: {
      en: "Pacific–Northwest corridor linking Baja California ports and border crossings down to Guadalajara.",
      es: "Corredor Pacífico–Noroeste que enlaza los puertos y cruces fronterizos de Baja California hasta Guadalajara.",
    },
  },
  "linea-blanca": {
    color: "#ffffff",
    name: { en: "Blanca / El Paso Corridor", es: "Blanca / Corredor El Paso" },
    desc: {
      en: "Central-north freight spine from Ciudad Juárez through Chihuahua to the Bajío.",
      es: "Eje de carga centro-norte desde Ciudad Juárez pasando por Chihuahua hacia el Bajío.",
    },
  },
  "linea-cafe": {
    color: "#75452b",
    name: { en: "Café / Central Spine", es: "Café / Eje Central" },
    desc: {
      en: "East–west central corridor connecting Toluca, CDMX, and Puebla to the Port of Veracruz.",
      es: "Corredor central este–oeste que conecta Toluca, CDMX y Puebla con el Puerto de Veracruz.",
    },
  },
  "corredor-verde": {
    color: "#a8a8a8",
    name: { en: "Corredor Verde (Planned)", es: "Corredor Verde (Planeado)" },
    desc: {
      en: "Planned rail freight guideway between Monterrey and Nuevo Laredo.",
      es: "Vía ferroviaria de carga planeada entre Monterrey y Nuevo Laredo.",
    },
  },
  "pacific-asia-express": {
    color: "#0877c4",
    name: { en: "Pacífico–Asia", es: "Pacífico–Asia" },
    desc: {
      en: "Trans-Pacific maritime shipping lane linking Ensenada, Manzanillo, and Lázaro Cárdenas with Asian ports.",
      es: "Ruta marítima transpacífica que conecta Ensenada, Manzanillo y Lázaro Cárdenas con puertos asiáticos.",
    },
  },
  "transpacific-gateway": {
    color: "#008750",
    name: { en: "Transpacífica", es: "Transpacífica" },
    desc: {
      en: "Direct deepwater container service between Lázaro Cárdenas, Manzanillo, and East Asia.",
      es: "Servicio directo de contenedores de altura entre Lázaro Cárdenas, Manzanillo y Asia Oriental.",
    },
  },
  "gulf-europe": {
    color: "#75452b",
    name: { en: "Golfo–Europa", es: "Golfo–Europa" },
    desc: {
      en: "Transatlantic maritime route connecting Veracruz and Altamira with European ports.",
      es: "Ruta marítima transatlántica que conecta Veracruz y Altamira con puertos europeos.",
    },
  },
  "gulf-us-east": {
    color: "#910095",
    name: { en: "Golfo–EEUU", es: "Golfo–EEUU" },
    desc: {
      en: "Short-sea Gulf shipping corridor linking Coatzacoalcos, Veracruz, and Altamira to the US East Coast.",
      es: "Ruta marítima de corta distancia que conecta Coatzacoalcos, Veracruz y Altamira con la costa este de EE. UU.",
    },
  },
};
