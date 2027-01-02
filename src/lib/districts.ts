export const DISTRICTS: Record<string, string[]> = {
  "Koshi": ["Bhojpur","Dhankuta","Ilam","Jhapa","Khotang","Morang","Okhaldhunga","Panchthar","Sankhuwasabha","Solukhumbu","Sunsari","Taplejung","Terhathum","Udayapur"],
  "Madhesh": ["Bara","Dhanusha","Mahottari","Parsa","Rautahat","Saptari","Sarlahi","Siraha"],
  "Bagmati": ["Bhaktapur","Chitwan","Dhading","Dolakha","Kathmandu","Kavrepalanchok","Lalitpur","Makwanpur","Nuwakot","Ramechhap","Rasuwa","Sindhuli","Sindhupalchok"],
  "Gandaki": ["Baglung","Gorkha","Kaski","Lamjung","Manang","Mustang","Myagdi","Nawalpur","Parbat","Syangja","Tanahun"],
  "Lumbini": ["Arghakhanchi","Banke","Bardiya","Dang","Eastern Rukum","Gulmi","Kapilvastu","Parasi","Palpa","Pyuthan","Rolpa","Rupandehi"],
  "Karnali": ["Dailekh","Dolpa","Humla","Jajarkot","Jumla","Kalikot","Mugu","Salyan","Surkhet","Western Rukum"],
  "Sudurpashchim": ["Achham","Baitadi","Bajhang","Bajura","Dadeldhura","Darchula","Doti","Kailali","Kanchanpur"],
};
export const ALL_DISTRICTS = Object.values(DISTRICTS).flat().sort();

const HERMES_SLUG: Record<string, string> = {
  "Eastern Rukum": "rukum-east",
  "Western Rukum": "rukum-west",
  Nawalpur: "nawalparasi-east",
  Parasi: "nawalparasi-west",
};

/** Page where the approved district rate book (PDF) of a district can be downloaded. */
export const districtRateUrl = (district: string) =>
  `https://download.hermes.com.np/district-rates/${HERMES_SLUG[district] ?? district.toLowerCase().replace(/\s+/g, "-")}/`;
