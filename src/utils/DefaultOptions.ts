interface OptionData {
    heading: string;
    popupContent: string;
    imageURL: string;
  }
  
  interface Options {
    [key: string]: {
      [key: string]: OptionData;
    };
  }
  
  export const optionsData: Options = {
    "Onsite Action": {
      "Light Box Popup": {
        heading: "50 % OFF",
        popupContent:
          " Don't miss out. Why not treat yourself and receive 50% off your order",
        imageURL:
          "https://images.pexels.com/photos/5872364/pexels-photo-5872364.jpeg?auto=compress&cs=tinysrgb&w=600",
      },
      "Full Screen Welcome Mat": {
        heading: "Welcome to Simply Natural!",
        popupContent:
          "Subscribe to our newsletter and we'll send you a coupon for 20% off your first purchase.",
        imageURL:
          "https://images.pexels.com/photos/7130473/pexels-photo-7130473.jpeg?auto=compress&cs=tinysrgb&w=600",
      },
      "Content Unlock": {
        heading: "PREMIUM CONTENT",
        popupContent:
          "Complete this form to unlock our exclusive content for free",
        imageURL:
          "https://images.pexels.com/photos/17483906/pexels-photo-17483906/free-photo-of-an-artist-s-illustration-of-artificial-intelligence-ai-this-image-represents-the-concept-of-artificial-general-intelligence-agi-it-was-created-by-domhnall-malone-as-part-of-the-visua.png?auto=compress&cs=tinysrgb&w=600",
      },
      "Side Bar": {
        heading: "Gardening Monthly",
        popupContent: "Subscribe to our newsletter for tips, coupons, and more.",
        imageURL:
          "https://images.pexels.com/photos/3847486/pexels-photo-3847486.jpeg?auto=compress&cs=tinysrgb&w=600",
      },
      "Floating Bar": {
        heading: "If you like the post, you'll LOVE our Product.",
        popupContent: "Subscribe to our newsletter for tips, coupons, and more.",
        imageURL:
          "https://images.pexels.com/photos/7794409/pexels-photo-7794409.jpeg?auto=compress&cs=tinysrgb&w=600",
      },
      "Side In scroll Bar": {
        heading: "If you like this blog, you'll LOVE our free ebook!",
        popupContent: "Download our free ebook Simply Natural Gardening.",
        imageURL:
          "https://images.pexels.com/photos/3760323/pexels-photo-3760323.jpeg?auto=compress&cs=tinysrgb&w=600",
      },
      "CowntDown Timer": {
        heading: "Last chance to enjoy 40% off!",
        popupContent: "When you complete your order in....",
        imageURL:
          "https://images.pexels.com/photos/6331085/pexels-photo-6331085.jpeg?auto=compress&cs=tinysrgb&w=600",
      },
      "Inline Form": {
        heading: "If you like this blog, you'll LOVE our free ebook!",
        popupContent: "Subscribe to our newsletter for tips, coupons, and more.",
        imageURL:
          "https://images.pexels.com/photos/7078712/pexels-photo-7078712.jpeg?auto=compress&cs=tinysrgb&w=600",
      },
    },
  };
  