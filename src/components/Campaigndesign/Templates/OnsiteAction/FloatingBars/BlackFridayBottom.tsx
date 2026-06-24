import { ForwardedRef, forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import apiCall from "../../../../../utils/apiInterceptor";
import { getTrigger } from "../../../CampaignUtils/triggers";
import EditorPanel from "../../EditorPanel";
import WireFrame from "../../WireFrame";

const BlackFridayBottom = forwardRef((props: any, contentRef: ForwardedRef<any>) => {
  const imageUrls = 'https://via.placeholder.com/50x50?text=Bag';
  const [imageUrl, setImageUrl] = useState(imageUrls);
  const fileInputRef = useRef<any>(null);

  const { currentTemplate } = props;
  const [selectedElement, setSelectedElement] = useState(null);
  const [teaserText, setTeaserText] = useState('Black Friday Deal');
  const [productUrl, setProductUrl] = useState('');
  const [content, setContent] = useState({
    welcomeText: '',
    heading: 'Black Friday',
    productName: '',
    originalPrice: '',
    discountedPrice: 'Grab 40% OFF in our black friday sale, starting now!',
    buttonText: 'Discover Deals',
  });

  const [styles, setStyles] = useState({
    welcomeText: {
      color: '#000000',
      fontSize: 'text-base',
      fontFamily: 'font-normal',
    },
    heading: {
      color: '#FFD700',
      fontSize: 'text-3xl',
      fontFamily: 'font-bold',
      fontWeight: 700,
    },
    productName: {
      color: '#848484',
      fontSize: 'text-base',
      fontFamily: 'font-normal',
      fontWeight: 400,
    },
    originalPrice: {
      color: '#7D7D7D',
      fontSize: 'text-base',
      fontFamily: 'font-bold',
      fontWeight: 600,
    },
    discountedPrice: {
      color: '#FFFFFF',
      fontSize: 'text-base',
      fontFamily: 'font-normal',
      fontWeight: 100,
    },
    buttonText: {
      color: '#fff',
      fontSize: 'text-base',
      fontFamily: 'font-semibold',
      buttonColor: '#AA944F',
      fontWeight: 600,
    },
  });

  const fontSizeOptions = [
    { label: 'Extra Small', value: 'text-xs' },
    { label: 'Small', value: 'text-sm' },
    { label: 'Base', value: 'text-base' },
    { label: 'Large', value: 'text-lg' },
    { label: 'Extra Large', value: 'text-xl' },
    { label: '2XL', value: 'text-2xl' },
    { label: '3XL', value: 'text-3xl' },
    { label: '4XL', value: 'text-4xl' },
  ];

  const fontFamilyOptions = [
    { label: 'Normal', value: 'font-normal' },
    { label: 'Medium', value: 'font-medium' },
    { label: 'Semi Bold', value: 'font-semibold' },
    { label: 'Bold', value: 'font-bold' },
    { label: 'Extra Bold', value: 'font-extrabold' },
  ];

  useEffect(() => {
    if (currentTemplate?.hasContent) {
      if (currentTemplate?.content) {
        setContent(currentTemplate.content);
      }
      if (currentTemplate?.styles) {
        setStyles(currentTemplate?.styles);
      }
      if (currentTemplate?.imageUrl) {
        setImageUrl(currentTemplate?.imageUrl);
      }
      setProductUrl(currentTemplate?.productUrl);
      setTeaserText(currentTemplate.teaserText);
    }
  }, [currentTemplate]);

  useImperativeHandle(contentRef, () => ({
    getData: () => ({
      content,
      styles,
      popUpContent: getScript(),
      productUrl,
      teaserText,
      imageUrl,
    }),
  }));

  const handleSelect = (element: any) => {
    setSelectedElement(element);
  };

  const handleContentChange = (element: any, value: any) => {
    setContent((prev: any) => ({
      ...prev,
      [element]: value,
    }));
  };

  const handleStyleChange = (element: any, styleType: any, value: any) => {
    setStyles((prev: any) => ({
      ...prev,
      [element]: {
        ...prev[element],
        [styleType]: value,
      },
    }));
  };

  const handleImageChange = async (e: any) => {
    try {
      const file = e.target.files[0];
      if (file) {
        const formData = new FormData();
        formData.append('file', file);
        const res: any = await apiCall.postForm('/campaign/upload-file', formData);
        if (res.success) {
          setImageUrl(res.uploadUrl);
        }
      }
    } catch (error) {
      console.log('error: ', error);
    }
  };

  const getScript = () => {
    try {
      const trigger = getTrigger(currentTemplate);
      const fontSizeMap: any = {
        'text-xs': '0.75rem',
        'text-sm': '0.875rem',
        'text-base': '1rem',
        'text-lg': '1.125rem',
        'text-xl': '1.25rem',
        'text-2xl': '1.5rem',
        'text-3xl': '1.875rem',
        'text-4xl': '2.25rem',
      };

      const fontWeightMap: any = {
        'font-normal': '400',
        'font-medium': '500',
        'font-semibold': '600',
        'font-bold': '700',
        'font-extrabold': '800',
      };

      const escapeString = (str: any) => {
        return str.replace(/'/g, "\\'").replace(/"/g, '\\"');
      };

      return `
            (function () {
                try {
                    var popUpShown = false;
                    var completelyClosed = false;

                    if (localStorage.getItem('${currentTemplate._id}') === 'true') {
                        return;
                    }

                    function createMiniButton() {
                        const isMobile = window.innerWidth < 600;
                        const miniBtnContainer = document.createElement('div');
                        miniBtnContainer.style.cssText = isMobile ? \`
                            position: fixed;
                            bottom: 0;
                            left: 0;
                            width: 100%;
                            display: flex;
                            justify-content: space-between;
                            align-items: center;
                            background-color: ${styles.buttonText.buttonColor};
                            color: ${styles.buttonText.color};
                            box-shadow: 0 -2px 5px rgba(0,0,0,0.2);
                            z-index: 99999998;
                            padding: 0.75rem 1rem;
                        \` : \`
                            position: fixed;
                            bottom: 20px;
                            left: 20px;
                            display: flex;
                            align-items: center;
                            background-color: ${styles.buttonText.buttonColor};
                            color: ${styles.buttonText.color};
                            border-radius: 0.5rem;
                            overflow: hidden;
                            box-shadow: 0 2px 5px rgba(0,0,0,0.2);
                            z-index: 99999998;
                            transition: all 0.3s ease;
                        \`;

                        // Check for other teasers and add count badge - with better debugging and timing
                        console.log('🔍 BlackFridayBottom: Checking for existing teasers...');
                        
                        // Add a small delay to ensure DOM is updated
                        setTimeout(() => {
                            // Use a more specific selector to find only teaser containers
                            const allTeasers = document.querySelectorAll('.urlpt-teaser-container, .dynamic-template-mini-btn, .content-unlock-mini-btn');
                            console.log('🔍 BlackFridayBottom: Found', allTeasers.length, 'existing teaser containers');
                            
                            // Log details of found elements
                            allTeasers.forEach((teaser, index) => {
                                console.log('🔍 BlackFridayBottom: Teaser', index, 'style:', teaser.style.cssText.substring(0, 100));
                            });
                            
                            if (allTeasers.length > 0) {
                                console.log('🔍 BlackFridayBottom: Adding count badge and hover effects');
                                
                                // Check if a count badge already exists
                                let existingCountBadge = document.querySelector('.teaser-count-badge');
                                if (!existingCountBadge) {
                                    // Create count badge only if one doesn't exist
                                    const countBadge = document.createElement('div');
                                    countBadge.className = 'teaser-count-badge';
                                    countBadge.style.cssText = 'position: absolute; top: -8px; right: -8px; background: #FF6B6B; color: white; border-radius: 50%; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; z-index: 99999999; box-shadow: 0 2px 4px rgba(0,0,0,0.3);';
                                    countBadge.textContent = allTeasers.length + 1;
                                    miniBtnContainer.appendChild(countBadge);
                                    console.log('🔍 BlackFridayBottom: Created new count badge with number:', allTeasers.length + 1);
                                } else {
                                    // Update existing count badge
                                    existingCountBadge.textContent = allTeasers.length + 1;
                                    console.log('🔍 BlackFridayBottom: Updated existing count badge to:', allTeasers.length + 1);
                                }
                                
                                // Add hover effect to spread teasers
                                                            const addHoverEffects = () => {
                                console.log('🔍 BlackFridayBottom: Hover ENTER - spreading teasers');
                                const teasers = document.querySelectorAll('.urlpt-teaser-container, .dynamic-template-mini-btn, .content-unlock-mini-btn');
                                    console.log('🔍 BlackFridayBottom: Found', teasers.length, 'teasers to spread');
                                    teasers.forEach((teaser, index) => {
                                        if (isMobile) {
                                            const transform = 'translateY(' + (-index * 60) + 'px)';
                                            teaser.style.transform = transform;
                                            console.log('🔍 BlackFridayBottom: Mobile teaser', index, 'transform:', transform);
                                        } else {
                                            const transform = 'translateX(' + (index * 30) + 'px) translateY(' + (-index * 15) + 'px)';
                                            teaser.style.transform = transform;
                                            console.log('🔍 BlackFridayBottom: Desktop teaser', index, 'transform:', transform);
                                        }
                                        // Ensure all teasers are visible by giving them high z-index values
                                        teaser.style.zIndex = 99999999 + index;
                                        console.log('🔍 BlackFridayBottom: Teaser', index, 'z-index:', 99999999 + index);
                                    });
                                };
                                
                                                            const removeHoverEffects = () => {
                                console.log('🔍 BlackFridayBottom: Hover LEAVE - resetting teasers');
                                const teasers = document.querySelectorAll('.urlpt-teaser-container, .dynamic-template-mini-btn, .content-unlock-mini-btn');
                                    teasers.forEach((teaser, index) => {
                                        teaser.style.transform = '';
                                        teaser.style.zIndex = '99999998';
                                        console.log('🔍 BlackFridayBottom: Reset teaser', index, 'transform and z-index');
                                    });
                                };
                                
                                // Add hover effects to this teaser
                                miniBtnContainer.addEventListener('mouseenter', addHoverEffects);
                                miniBtnContainer.addEventListener('mouseleave', removeHoverEffects);
                                console.log('🔍 BlackFridayBottom: Added hover effects to new teaser');
                                
                                // Add hover effects to all existing teasers
                                allTeasers.forEach((teaser, index) => {
                                    teaser.addEventListener('mouseenter', addHoverEffects);
                                    teaser.addEventListener('mouseleave', removeHoverEffects);
                                    console.log('🔍 BlackFridayBottom: Added hover effects to existing teaser', index);
                                });
                            } else {
                                console.log('🔍 BlackFridayBottom: No existing teasers found, skipping count badge and hover effects');
                            }
                        }, 100); // 100ms delay

                        const miniBtn = document.createElement('button');
                        miniBtn.textContent = '${escapeString(teaserText || '')}';
                        miniBtn.style.cssText = isMobile ? \`
                            font-size: ${fontSizeMap[styles.buttonText.fontSize] || '1rem'};
                            font-weight: ${fontWeightMap[styles.buttonText.fontFamily] || '600'};
                            padding: 0.5rem 1rem;
                            border: none;
                            background: transparent;
                            color: inherit;
                            cursor: pointer;
                            flex: 1;
                            text-align: left;
                        \` : \`
                            font-size: ${fontSizeMap[styles.buttonText.fontSize] || '1rem'};
                            font-weight: ${fontWeightMap[styles.buttonText.fontFamily] || '600'};
                            padding: 0.5rem 1rem;
                            border: none;
                            background: transparent;
                            color: inherit;
                            cursor: pointer;
                        \`;

                        const divider = document.createElement('span');
                        divider.style.cssText = isMobile ? \`
                            display: none;
                        \` : \`
                            width: 1px;
                            height: 20px;
                            background-color: rgba(255,255,255,0.3);
                        \`;

                        const permanentCloseBtn = document.createElement('button');
                        permanentCloseBtn.innerHTML = '×';
                        permanentCloseBtn.style.cssText = isMobile ? \`
                            font-size: 1.5rem;
                            font-weight: bold;
                            padding: 0 0.75rem;
                            border: none;
                            background: transparent;
                            color: inherit;
                            cursor: pointer;
                            display: flex;
                            align-items: center;
                        \` : \`
                            font-size: 1.5rem;
                            font-weight: bold;
                            padding: 0 0.75rem;
                            height: 100%;
                            border: none;
                            background: transparent;
                            color: inherit;
                            cursor: pointer;
                            display: flex;
                            align-items: center;
                        \`;
                        permanentCloseBtn.title = 'Permanently close';

                        miniBtn.onclick = () => {
                            main();
                            miniBtnContainer.remove();
                        };

                        permanentCloseBtn.onclick = (e) => {
                            e.stopPropagation();
                            completelyClosePopup();
                            miniBtnContainer.remove();
                        };

                        miniBtnContainer.appendChild(miniBtn);
                        if (!isMobile) {
                            miniBtnContainer.appendChild(divider);
                        }
                        miniBtnContainer.appendChild(permanentCloseBtn);
                        document.body.appendChild(miniBtnContainer);
                    }

                    function completelyClosePopup() {
                        completelyClosed = true;
                        localStorage.setItem('${currentTemplate._id}', 'true');
                        const overlay = document.querySelector('div[data-popup="true"]');
                        if (overlay) overlay.remove();
                        document.body.style.overflow = '';
                    }

                    function main() {
                        if (popUpShown || completelyClosed) return;
                        popUpShown = true;

                        const isMobile = window.innerWidth < 600;
                        document.body.style.overflow = 'hidden';
                        const overlay = document.createElement('div');
                        overlay.setAttribute('data-popup', 'true');
                        overlay.style.cssText = \`
                            position: fixed;
                            top: 0;
                            left: 0;
                            width: 100vw;
                            height: 100vh;
                            background-color: rgba(0, 0, 0, 0.5);
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            z-index: 99999999;
                            padding: 1rem;
                            box-sizing: border-box;
                        \`;

                        const container = document.createElement('div');
                        container.style.cssText = isMobile ? \`
                            position: relative;
                            width: 100%;
                            max-width: 90vw;
                            border: 1px solid #D2D2D2;
                            border-radius: 0.75rem;
                            padding: 1.5rem 1rem 1rem;
                            background-color: #fff;
                            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
                            display: flex;
                            flex-direction: column;
                            align-items: center;
                            text-align: center;
                            box-sizing: border-box;
                            max-height: 90vh;
                            overflow-y: auto;
                        \` : \`
                            position: fixed;
                            bottom: 15px;
                            left: 0;
                            width: 100%;
                            max-width: 100%;
                            border: 1px solid #D2D2D2;
                            border-radius: 0;
                            padding: 1rem;
                            background: linear-gradient(to right, #4B5563, #000000);
                            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
                            display: flex;
                            flex-direction: row;
                            align-items: center;
                            justify-content: space-between;
                            text-align: center;
                            box-sizing: border-box;
                        \`;

                        const closeBtn = document.createElement('button');
                        closeBtn.innerHTML = '✕';
                        closeBtn.style.cssText = \`
                            position: absolute;
                            top: 0.5rem;
                            right: 0.5rem;
                            color: #A3A3A3;
                            font-family: 'Poppins', sans-serif;
                            background-color: transparent;
                            border-radius: 50%;
                            padding: 0.25rem;
                            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
                            cursor: pointer;
                            opacity: 0.5;
                            border: none;
                            font-size: 1rem;
                            width: 25px;
                            height: 25px;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                        \`;

                        const welcomeText = document.createElement('div');
                        welcomeText.style.cssText = \`
                            display: none;
                        \`;
                        welcomeText.textContent = '${escapeString(content.welcomeText)}';

                        const headline = document.createElement('div');
                        headline.style.cssText = isMobile ? \`
                            color: ${styles.heading.color};
                            font-size: ${fontSizeMap[styles.heading.fontSize] || '1.25rem'};
                            font-weight: ${fontWeightMap[styles.heading.fontFamily] || styles.heading.fontWeight || '700'};
                            font-family: 'Poppins', sans-serif;
                            margin-top: 0.5rem;
                            margin-bottom: 1rem;
                        \` : \`
                            color: ${styles.heading.color};
                            font-size: ${fontSizeMap[styles.heading.fontSize] || '1.5rem'};
                            font-weight: ${fontWeightMap[styles.heading.fontFamily] || styles.heading.fontWeight || '700'};
                            font-family: 'Poppins', sans-serif;
                            margin-top: 0.5rem;
                            margin-bottom: 0;
                        \`;
                        headline.textContent = '${escapeString(content.heading)}';

                        const contentWrapper = document.createElement('div');
                        contentWrapper.style.cssText = isMobile ? \`
                            display: flex;
                            flex-direction: column;
                            gap: 1rem;
                            width: 100%;
                            align-items: center;
                        \` : \`
                            display: flex;
                            flex-direction: row;
                            gap: 1.5rem;
                            width: 100%;
                            align-items: center;
                            justify-content: center;
                        \`;

                        const productImage = document.createElement('img');
                        productImage.src = '${imageUrl}';
                        productImage.alt = 'Product Image';
                        productImage.style.cssText = isMobile ? \`
                            width: 140px;
                            height: 140px;
                            border-radius: 10px;
                            border: 1px solid #D2D2D2;
                            object-fit: cover;
                            margin: 0 auto;
                        \` : \`
                            width: 50px;
                            height: 50px;
                            border-radius: 0;
                            border: none;
                            object-fit: cover;
                            margin-left: 1rem;
                        \`;

                        const productDetails = document.createElement('div');
                        productDetails.style.cssText = isMobile ? \`
                            flex: 1;
                            display: flex;
                            flex-direction: column;
                            align-items: center;
                            text-align: center;
                            width: 100%;
                            gap: 0.5rem;
                        \` : \`
                            flex: 1;
                            display: flex;
                            flex-direction: column;
                            align-items: center;
                            gap: 0.5rem;
                        \`;

                        const productName = document.createElement('div');
                        productName.style.cssText = \`
                            display: none;
                        \`;
                        productName.textContent = '${escapeString(content.productName)}';

                        const priceContainer = document.createElement('div');
                        priceContainer.style.cssText = isMobile ? \`
                            display: flex;
                            gap: 1rem;
                            justify-content: center;
                            margin: 0.25rem 0;
                            align-items: center;
                        \` : \`
                            display: flex;
                            flex-direction: column;
                            gap: 0.25rem;
                            justify-content: center;
                            align-items: center;
                        \`;

                        const originalPrice = document.createElement('span');
                        originalPrice.style.cssText = \`
                            display: none;
                        \`;
                        originalPrice.textContent = '${escapeString(content.originalPrice)}';

                        const discountedPrice = document.createElement('span');
                        discountedPrice.style.cssText = \`
                            color: ${styles.discountedPrice.color};
                            font-size: ${fontSizeMap[styles.discountedPrice.fontSize] || '1rem'};
                            font-weight: ${fontWeightMap[styles.discountedPrice.fontFamily] || styles.discountedPrice.fontWeight || '400'};
                            font-family: 'Poppins', sans-serif;
                        \`;
                        discountedPrice.textContent = '${escapeString(content.discountedPrice)}';

                        const ctaBtn = document.createElement('button');
                        ctaBtn.textContent = '${escapeString(content.buttonText)}';
                        ctaBtn.style.cssText = isMobile ? \`
                            background-color: ${styles.buttonText.buttonColor};
                            color: ${styles.buttonText.color};
                            font-size: ${fontSizeMap[styles.buttonText.fontSize] || '1rem'};
                            font-weight: ${fontWeightMap[styles.buttonText.fontFamily] || '600'};
                            font-family: 'Poppins', sans-serif;
                            padding: 0.75rem 1.5rem;
                            border-radius: 0.5rem;
                            border: none;
                            cursor: pointer;
                            width: 100%;
                            transition: background-color 0.2s;
                            margin-top: 0.5rem;
                        \` : \`
                            background-color: ${styles.buttonText.buttonColor};
                            color: ${styles.buttonText.color};
                            font-size: ${fontSizeMap[styles.buttonText.fontSize] || '1rem'};
                            font-weight: ${fontWeightMap[styles.buttonText.fontFamily] || '600'};
                            font-family: 'Poppins', sans-serif;
                            padding: 0.5rem 1rem;
                            border-radius: 0.5rem;
                            border: none;
                            cursor: pointer;
                            margin-right: 5rem;
                            transition: background-color 0.2s;
                        \`;
                        ctaBtn.onmouseover = () => {
                            ctaBtn.style.backgroundColor = '#DAA520';
                        };
                        ctaBtn.onmouseout = () => {
                            ctaBtn.style.backgroundColor = '${styles.buttonText.buttonColor}';
                        };

                        ctaBtn.addEventListener('click', () => {
                            window.open('${productUrl}', '_blank');
                        });

                        const giftImage = document.createElement('img');
                        giftImage.src = 'https://via.placeholder.com/50x50?text=Gift';
                        giftImage.alt = 'Gift Image';
                        giftImage.style.cssText = isMobile ? \`
                            width: 140px;
                            height: 140px;
                            border-radius: 10px;
                            border: 1px solid #D2D2D2;
                            object-fit: cover;
                            margin: 0 auto;
                        \` : \`
                            width: 50px;
                            height: 50px;
                            border-radius: 0;
                            border: none;
                            object-fit: cover;
                            margin-right: 1rem;
                        \`;

                        closeBtn.onclick = () => {
                            document.body.style.overflow = '';
                            overlay.remove();
                            popUpShown = false;
                            createMiniButton();
                        };

                        priceContainer.appendChild(originalPrice);
                        priceContainer.appendChild(discountedPrice);
                        productDetails.appendChild(productName);
                        productDetails.appendChild(priceContainer);
                        contentWrapper.appendChild(productImage);
                        contentWrapper.appendChild(productDetails);
                        contentWrapper.appendChild(ctaBtn);
                        container.appendChild(closeBtn);
                        container.appendChild(welcomeText);
                        container.appendChild(headline);
                        container.appendChild(contentWrapper);
                        container.appendChild(giftImage);
                        overlay.appendChild(container);
                        document.body.appendChild(overlay);
                    }

                    if (document.readyState === 'loading') {
                        document.addEventListener('DOMContentLoaded', function () {
                            ${trigger}
                        });
                    } else {
                        ${trigger}
                    }
                } catch (error) {
                    console.error('Popup initialization failed:', error);
                }
            })();
        `;
    } catch (error) {
      console.error('Error generating popup script:', error);
      return '';
    }
  };

  return (
    <div className="flex flex-col md:flex-row w-full">
      <WireFrame>
        <div className="relative w-full h-full">
          <>
            <style>{`
                    .sparkle-wrapper {
                      position: relative;
                      z-index: 0;
                      background: #000; 
                      display: flex;justify-content: center;align-items: center;padding: 15px 0;
                    }
                    .sparkle-wrapper::before {
                      content: "";
                      position: absolute;
                      top: 0;
                      bottom: 0;
                      right: 0;
                      background: url('https://urlpt-assets.s3.ap-south-1.amazonaws.com/template-assets/golden_sparkle.jpg');
                      background-size: contain;
                      width: 100%;
                      background-repeat: no-repeat;
                      background-position: right;
                      z-index: -1;
                    }
                    .sparkle-wrapper::after {
                      content: "";
                      position: absolute;
                      top: 0;
                      bottom: 0;
                      left: 0;
                      background: url('https://urlpt-assets.s3.ap-south-1.amazonaws.com/template-assets/golden_sparkle_left.png');
                      background-size: contain;
                      width: 100%;
                      background-repeat: no-repeat;
                      background-position: left;
                      z-index: -1;
                    }
                  `}</style>

            <div className="absolute bottom-1 bg-red-800 h-[100px] w-full border flex flex-col">
              <div className="flex-grow bg-white/20">
                {/* First inner div (takes remaining height) */}
              </div>

              <div className="sparkle-wrapper">
                {/* <div
                  className="w-[20%] bg-[url('https://urlpt-assets.s3.ap-south-1.amazonaws.com/template-assets/golden_sparkle.jpg')] bg-cover bg-center -scale-x-100"
                ></div> */}

                <div
                  className=" flex items-center content-center" >
                  <div
                    className={`${styles.discountedPrice.fontSize} ${styles.discountedPrice.fontFamily} cursor-pointer ${selectedElement === 'discountedPrice' ? 'ring-2 ring-blue-500' : ''}`}
                    style={{
                      color: styles.discountedPrice.color,
                      fontFamily: 'Inria Serif, sans-serif',
                      fontWeight: styles.discountedPrice.fontWeight,
                    }}
                    onClick={() => handleSelect('discountedPrice')}
                  >

                    {content.discountedPrice}
                  </div>
                  <button
                    className={`${styles.buttonText.fontSize} ${styles.buttonText.fontFamily} ml-[15px] py-2 px-6 w-full hover:bg-gray-800 transition cursor-pointer ${selectedElement === 'buttonText' ? 'ring-2 ring-blue-500' : ''}`}
                    style={{
                      color: styles.buttonText.color,
                      backgroundColor: styles.buttonText.buttonColor,
                      fontFamily: 'Inria Serif, sans-serif',
                      fontWeight: 600, width: "auto",
                    }}
                    onClick={() => handleSelect('buttonText')}
                  >
                    {content.buttonText}
                  </button>
                </div>

                {/* <div
                  className="w-[20%] bg-[url('https://urlpt-assets.s3.ap-south-1.amazonaws.com/template-assets/golden_sparkle.jpg')] bg-cover bg-center"
                ></div> */}
              </div>
            </div>
          </>





        </div>
      </WireFrame>

      <div className="w-full md:w-1/3 p-4 bg-white overflow-y-auto">
        <EditorPanel
          selectedElement={selectedElement}
          content={content}
          styles={styles}
          fontSizeOptions={fontSizeOptions}
          fontFamilyOptions={fontFamilyOptions}
          onContentChange={handleContentChange}
          onStyleChange={handleStyleChange}
        />

        <div className="border-2 border-gray-300 p-4 max-w-md">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Product URL
            </label>
            <input
              onChange={(e) => setProductUrl(e.target.value)}
              value={productUrl || ''}
              type="text"
              placeholder="Enter Product URL"
              className="w-full px-4 py-2 text-base border-2 border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          <div className="mt-[10px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Teaser Text
            </label>
            <input
              onChange={(e) => setTeaserText(e.target.value)}
              value={teaserText || ''}
              type="text"
              placeholder="Enter Teaser Text"
              className="w-full px-4 py-2 text-base border-2 border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
        </div>
      </div>
    </div>
  );
});



export default BlackFridayBottom;