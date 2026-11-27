import { defineQuery } from "next-sanity";

const ACTIVE_SALE = `*[_type == "storeSale" && isActive == true && dateTime(endsAt) > dateTime(now())] | order(endsAt desc)[0]`;
const SALE_FACTOR = `(100 - coalesce(${ACTIVE_SALE}.percentOff, 0)) / 100`;

// Prices come back already reduced by any running store-wide sale; the
// full* fields keep the undiscounted amounts so the cart can re-price
// items if the sale ends or changes before checkout.
const PRODUCT_FIELDS = `
  _id,
  name,
  slug,
  "salePercent": coalesce(${ACTIVE_SALE}.percentOff, 0),
  "fullPrice": price,
  "price": round(price * ${SALE_FACTOR}),
  "comparePrice": select(defined(${ACTIVE_SALE}) => price, comparePrice),
  description,
  image,
  colors,
  sizes,
  categories,
  collection,
  inStock,
  displayOrder,
  allowMultipleColors,
  "fullExtraColorPrice": extraColorPrice,
  "extraColorPrice": round(extraColorPrice * ${SALE_FACTOR}),
  hasAddOn,
  addOnName,
  "fullAddOnPrice": addOnPrice,
  "addOnPrice": round(addOnPrice * ${SALE_FACTOR}),
  colorVariants[] {
    color,
    images,
    stockNote
  }
`;

export const activeSaleQuery = defineQuery(`${ACTIVE_SALE}{ percentOff, endsAt }`);

export const productQuery = defineQuery(
  `*[_type == "product"] | order(displayOrder asc, _createdAt desc) { ${PRODUCT_FIELDS} }`,
);

export const productBySlugQuery = defineQuery(`
  *[_type == "product" && slug.current == $slug][0] { ${PRODUCT_FIELDS} }
`);

export const productByNameQuery = defineQuery(`
  *[_type == "product" && lower(name) == lower($name)][0] { ${PRODUCT_FIELDS} }
`);

export const allProductSlugsQuery = defineQuery(
  `*[_type == "product" && defined(slug.current)]{ "slug": slug.current, name }`,
);

export const collectionQuery = defineQuery(`
  *[_type == "product" && $category in categories[]] | order(displayOrder asc, _createdAt desc) { ${PRODUCT_FIELDS} }
`);

export const searchQuery = defineQuery(`
  *[_type == "product" && (
    name match $q ||
    description match $q
  )] | order(displayOrder asc) { _id, name, slug, price, image }
`);
