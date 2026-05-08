export const extractProductMeta = (
  urlString
) => {

  try {

    const url =
      new URL(urlString);

    const host =
      url.hostname
      .replace("www.", "")
      .toLowerCase();

    // AMAZON
    if(host.includes("amazon.")){

      const match =
        url.pathname.match(
          /\/(?:dp|gp\/product)\/([A-Z0-9]{10})/i
        );

      const asin = match?.[1];

      if(!asin) return null;

      return {

        source: "amazon",

        productKey: asin,
      };
    }

    // FLIPKART
    if(host.includes("flipkart.")){

      const pid =
        url.searchParams.get("pid");

      if(!pid) return null;

      return {

        source: "flipkart",

        productKey: pid,
      };
    }

    // MYNTRA
    if(host.includes("myntra.")){

      return {

        source: "myntra",

        productKey:
          url.pathname,
      };
    }

    // AJIO
    if(host.includes("ajio.")){

      return {

        source: "ajio",

        productKey:
          url.pathname,
      };
    }

    // MEESHO
    if(host.includes("meesho.")){

      return {

        source: "meesho",

        productKey:
          url.pathname,
      };
    }

    // OTHER
    return {

      source: "other",

      productKey:
        url.pathname,
    };

  } catch (error) {

    return null;
  }
};