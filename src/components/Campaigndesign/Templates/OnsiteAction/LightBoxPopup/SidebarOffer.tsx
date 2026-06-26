import { useImperativeHandle, forwardRef, useState, useEffect } from 'react';
import EditorPanel from '../../EditorPanel';
import { getTrigger } from '../../../CampaignUtils/triggers';

type SideBarOfferProps = {
  currentTemplate: any; // Replace `any` with the proper type
};

const SidebarOffer = forwardRef<any, SideBarOfferProps>(({ currentTemplate }, contentRef) => {
  const [selectedElement, setSelectedElement] = useState<any>(null);
  const [content, setContent] = useState<any>({
    heading: "Join Our Early Access\nProgram",
    subheading: "Be the first to try our new AI-powered features",
    buttonText: "Get Early Access",
    linkText: "I'll join later",
  });

  const [styles, setStyles] = useState<any>({
    heading: {
      color: "#1E293B", // Slate-800
      fontSize: "text-2xl",
      fontFamily: "font-bold",
    },
    subheading: {
      color: "#64748B", // Slate-500
      fontSize: "text-base",
      fontFamily: "font-normal",
    },
    buttonText: {
      color: "#FFFFFF",
      fontSize: "text-base",
      fontFamily: "font-semibold",
    },
    linkText: {
      color: "#64748B", // Slate-500
      fontSize: "text-sm",
      fontFamily: "font-normal",
    },
  });

  const fontSizeOptions: any = [
    { label: "Extra Small", value: "text-xs" },
    { label: "Small", value: "text-sm" },
    { label: "Base", value: "text-base" },
    { label: "Large", value: "text-lg" },
    { label: "Extra Large", value: "text-xl" },
    { label: "2XL", value: "text-2xl" },
    { label: "3XL", value: "text-3xl" },
    { label: "4XL", value: "text-4xl" },
  ];

  const fontFamilyOptions: any = [
    { label: "Normal", value: "font-normal" },
    { label: "Medium", value: "font-medium" },
    { label: "Semi Bold", value: "font-semibold" },
    { label: "Bold", value: "font-bold" },
    { label: "Extra Bold", value: "font-extrabold" },
  ];

  useEffect(() => {
    if (currentTemplate.hasContent) {
      if (currentTemplate.content) {
        setContent(currentTemplate.content);
      }
      if (currentTemplate.styles) {
        setStyles(currentTemplate.styles);
      }
    }
  }, [currentTemplate]);

  useImperativeHandle(contentRef, () => ({
    getData: () => ({ content, styles, popUpContent: getScript() }),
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

  const getScript = () => {
    const trigger = getTrigger(currentTemplate);

    const scriptData = `
      (function () {
        var popUpShown = false;
        function main() {
          document.body.style.overflow = 'auto';

          // Create sidebar container
          const sidebar = document.createElement('div');
          sidebar.setAttribute('data-sidebar', 'true');
          sidebar.style.position = 'fixed';
          sidebar.style.top = '25vh';
          sidebar.style.right = '0';
          sidebar.style.width = '300px';
          sidebar.style.height = '45vh';
          sidebar.style.backgroundColor = '#FFFFFF'; // White background
          sidebar.style.borderTopLeftRadius = '1rem';
          sidebar.style.borderBottomLeftRadius = '1rem';
          sidebar.style.padding = '2rem';
          sidebar.style.textAlign = 'center';
          sidebar.style.color = '#1E293B';
          sidebar.style.zIndex = '99999999';
          sidebar.style.boxShadow = '-5px 0 15px rgba(0, 0, 0, 0.1)';
          sidebar.style.overflowY = 'auto';
          sidebar.style.transition = 'transform 0.3s ease-in-out';
          sidebar.style.transform = 'translateX(100%)';
          sidebar.style.fontFamily = 'Inter, ui-sans-serif, system-ui, sans-serif';

          // Slide in after a short delay
          setTimeout(() => {
            sidebar.style.transform = 'translateX(0)';
          }, 100);

          // Decorative circle (top-left)
          const circleTopLeft = document.createElement('div');
          circleTopLeft.style.position = 'absolute';
          circleTopLeft.style.top = '10px';
          circleTopLeft.style.left = '10px';
          circleTopLeft.style.width = '50px';
          circleTopLeft.style.height = '50px';
          circleTopLeft.style.backgroundColor = '#8B5CF6'; // Purple-500
          circleTopLeft.style.borderRadius = '50%';
          circleTopLeft.style.opacity = '0.2';

          // Decorative circle (bottom-right)
          const circleBottomRight = document.createElement('div');
          circleBottomRight.style.position = 'absolute';
          circleBottomRight.style.bottom = '20px';
          circleBottomRight.style.right = '20px';
          circleBottomRight.style.width = '70px';
          circleBottomRight.style.height = '70px';
          circleBottomRight.style.backgroundColor = '#10B981'; // Emerald-500
          circleBottomRight.style.borderRadius = '50%';
          circleBottomRight.style.opacity = '0.15';

          // Headline text
          const headline = document.createElement('div');
          headline.style.whiteSpace = 'pre-wrap';
          headline.style.fontSize = '1.25rem';
          headline.style.fontWeight = 'bold';
          headline.style.marginBottom = '1rem';
          headline.innerHTML = ${JSON.stringify(content.heading || "")};

          // Subtext
          const subtext = document.createElement('div');
          subtext.style.fontSize = '0.875rem';
          subtext.style.fontWeight = 'normal';
          subtext.style.marginBottom = '1.5rem';
          subtext.style.color = '#64748B';
          subtext.textContent = ${JSON.stringify(content.subheading || "")};

          // CTA Button
          const ctaBtn = document.createElement('button');
          ctaBtn.textContent = ${JSON.stringify(content.buttonText || "")};
          ctaBtn.style.backgroundColor = '#8B5CF6'; // Purple-500
          ctaBtn.style.color = '#FFFFFF';
          ctaBtn.style.fontSize = '0.875rem';
          ctaBtn.style.fontWeight = '600';
          ctaBtn.style.padding = '0.75rem 1.5rem';
          ctaBtn.style.borderRadius = '0.5rem';
          ctaBtn.style.marginBottom = '1rem';
          ctaBtn.style.border = 'none';
          ctaBtn.style.cursor = 'pointer';
          ctaBtn.style.width = '100%';
          ctaBtn.style.transition = 'background-color 0.2s';
          ctaBtn.onmouseover = () => { ctaBtn.style.backgroundColor = '#7C3AED'; }; // Purple-600
          ctaBtn.onmouseout = () => { ctaBtn.style.backgroundColor = '#8B5CF6'; }; // Purple-500

          // No Thanks Link
          const noThanks = document.createElement('div');
          noThanks.textContent = ${JSON.stringify(content.linkText || "")};
          noThanks.style.fontSize = '0.75rem';
          noThanks.style.fontWeight = 'normal';
          noThanks.style.textDecoration = 'underline';
          noThanks.style.cursor = 'pointer';
          noThanks.style.color = '#64748B'; // Slate-500

          // Close Button
          const closeBtn = document.createElement('div');
          closeBtn.innerHTML = '×';
          closeBtn.style.position = 'absolute';
          closeBtn.style.top = '0.5rem';
          closeBtn.style.right = '0.75rem';
          closeBtn.style.fontSize = '1.5rem';
          closeBtn.style.cursor = 'pointer';
          closeBtn.style.color = '#64748B';

          closeBtn.onclick = () => {
            sidebar.style.transform = 'translateX(100%)';
            setTimeout(() => {
              document.body.style.overflow = '';
              sidebar.remove();
            }, 300);
          };

          noThanks.onclick = () => {
            sidebar.style.transform = 'translateX(100%)';
            setTimeout(() => {
              document.body.style.overflow = '';
              sidebar.remove();
            }, 300);
          };

          // Assemble sidebar
          sidebar.appendChild(circleTopLeft);
          sidebar.appendChild(circleBottomRight);
          sidebar.appendChild(closeBtn);
          sidebar.appendChild(headline);
          sidebar.appendChild(subtext);
          sidebar.appendChild(ctaBtn);
          sidebar.appendChild(noThanks);
          document.body.appendChild(sidebar);
          popUpShown = true;
        }

        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', function () {
            ${trigger}
          });
        } else {
          ${trigger}
        }
      })();
    `;
    return scriptData;
  };

  return (
    <div className="flex w-full min-h-screen bg-gray-100">
      {/* Preview Area */}
      <div className="w-3/4 p-4 flex items-center justify-end bg-gray-200">
        <div className="relative bg-white rounded-tl-lg rounded-bl-lg shadow-lg p-6 w-80 text-center overflow-y-auto h-[80vh] transition-transform transform translate-x-0 font-sans">
          <div className="absolute top-2.5 left-2.5 w-12 h-12 bg-purple-500 rounded-full opacity-20"></div>
          <div className="absolute bottom-5 right-5 w-16 h-16 bg-emerald-500 rounded-full opacity-15"></div>

          <div
            className={`w-full ${styles.heading.fontSize} ${styles.heading.fontFamily} mb-4 leading-tight whitespace-pre-wrap cursor-pointer ${selectedElement === 'heading' ? 'ring-2 ring-blue-500' : ''
              }`}
            style={{ color: styles.heading.color }}
            onClick={() => handleSelect('heading')}
          >
            {content.heading}
          </div>

          <div
            className={`w-full ${styles.subheading.fontSize} ${styles.subheading.fontFamily} mb-6 cursor-pointer ${selectedElement === 'subheading' ? 'ring-2 ring-blue-500' : ''
              }`}
            style={{ color: styles.subheading.color }}
            onClick={() => handleSelect('subheading')}
          >
            {content.subheading}
          </div>

          <button
            className={`w-full bg-purple-500 ${styles.buttonText.fontSize} ${styles.buttonText.fontFamily} py-3 px-6 rounded-lg mb-4 hover:bg-purple-600 transition cursor-pointer ${selectedElement === 'buttonText' ? 'ring-2 ring-blue-500' : ''
              }`}
            style={{ color: styles.buttonText.color }}
            onClick={() => handleSelect('buttonText')}
          >
            {content.buttonText}
          </button>

          <div
            className={`w-full ${styles.linkText.fontSize} ${styles.linkText.fontFamily} cursor-pointer hover:underline ${selectedElement === 'linkText' ? 'ring-2 ring-blue-500' : ''
              }`}
            style={{ color: styles.linkText.color }}
            onClick={() => handleSelect('linkText')}
          >
            {content.linkText}
          </div>

          <div
            className="absolute top-2 right-3 text-slate-500 text-2xl cursor-pointer"
            onClick={() => { }}
          >
            ×
          </div>
        </div>
      </div>

      {/* Sidebar (Editor Area) */}
      <div className="w-1/4 p-4 bg-white overflow-y-auto border-l">
        <EditorPanel
          selectedElement={selectedElement}
          content={content}
          styles={styles}
          fontSizeOptions={fontSizeOptions}
          fontFamilyOptions={fontFamilyOptions}
          onContentChange={handleContentChange}
          onStyleChange={handleStyleChange}
        />
      </div>
    </div>
  );
});

SidebarOffer.displayName = 'Sidebar Offer';

export default SidebarOffer;