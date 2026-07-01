import React, { useState, useEffect, useRef, useCallback, JSX } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import {
  MoveUp,
  MoveDown,
  Save,
  Code,
  Type,
  Image,
  MousePointer,
  Monitor,
  Smartphone,
  Minus,
  Video,
  Radio,
  Check,
  MessageCircleCode,
  Timer,
  ShipWheel,
  ChevronLeft,
  ChevronRight,
  X,
  Maximize2,
  ShoppingCart,
  ReceiptIndianRupee,
  Link,
  BadgePercent,
  Receipt,
  Facebook,
  Instagram,
  Linkedin,
  Youtube,
  MessageCircleHeart,
  Twitter,
  Trash2,
} from "lucide-react";
import { toast } from "react-toastify";
import apiCall from "../../utils/apiInterceptor";
import { useNavigate, useParams } from "react-router-dom";
import Select from "react-select";
import SpinWheel from "./SpinWheel";

const TimerCountdown = ({
  days = 0,
  hours = 0,
  minutes = 0,
  seconds = 0,
  style,
  preview,
  isRunning,
  resetKey,
}: {
  days?: number;
  hours?: number;
  minutes?: number;
  seconds?: number;
  style: React.CSSProperties;
  preview?: boolean;
  isRunning?: boolean;
  resetKey?: number;
}) => {
  const initialSeconds =
    (days || 0) * 24 * 3600 +
    (hours || 0) * 3600 +
    (minutes || 0) * 60 +
    (seconds || 0);

  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    setSecondsLeft(initialSeconds);
  }, [days, hours, minutes, seconds, resetKey]);

  useEffect(() => {
    if (preview) {
      setSecondsLeft(initialSeconds);
      return;
    }
    if (!isRunning || secondsLeft <= 0 || isPaused) return;
    const interval = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning, secondsLeft, initialSeconds, preview, isPaused]);

  const d = Math.floor(secondsLeft / (24 * 3600));
  const h = Math.floor((secondsLeft % (24 * 3600)) / 3600);
  const m = Math.floor((secondsLeft % 3600) / 60);
  const s = secondsLeft % 60;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
      <div
        style={{
          ...style,
          display: "flex",
          gap: "8px",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div
          style={{
            background: "#fff",
            color: "#222",
            borderRadius: "8px",
            padding: "12px 16px",
            minWidth: "60px",
            textAlign: "center",
            fontWeight: "bold",
          }}
        >
          {d}
          <div style={{ fontSize: "12px", fontWeight: "normal" }}>DD</div>
        </div>
        <div
          style={{
            background: "#fff",
            color: "#222",
            borderRadius: "8px",
            padding: "12px 16px",
            minWidth: "60px",
            textAlign: "center",
            fontWeight: "bold",
          }}
        >
          {h.toString().padStart(2, "0")}
          <div style={{ fontSize: "12px", fontWeight: "normal" }}>HH</div>
        </div>
        <div
          style={{
            background: "#fff",
            color: "#222",
            borderRadius: "8px",
            padding: "12px 16px",
            minWidth: "60px",
            textAlign: "center",
            fontWeight: "bold",
          }}
        >
          {m.toString().padStart(2, "0")}
          <div style={{ fontSize: "12px", fontWeight: "normal" }}>MM</div>
        </div>
        <div
          style={{
            background: "#fff",
            color: "#222",
            borderRadius: "8px",
            padding: "12px 16px",
            minWidth: "60px",
            textAlign: "center",
            fontWeight: "bold",
          }}
        >
          {s.toString().padStart(2, "0")}
          <div style={{ fontSize: "12px", fontWeight: "normal" }}>SS</div>
        </div>
      </div>
    </div>
  );
};

interface ElementStyle {
  color?: string;
  fontSize?: string;
  fontFamily?: string;
  fontWeight?: string;
  backgroundColor?: string;
  width?: string;
  padding?: string;
  margin?: string;
  marginTop?: string;
  marginRight?: string;
  marginBottom?: string;
  marginLeft?: string;
  border?: string;
  borderRadius?: string;
  cursor?: string;
  textAlign?: "left" | "center" | "right";
  textDecoration?: string;
  resize?: "none" | "both" | "horizontal" | "vertical";
  position?: "absolute" | "relative" | "fixed" | "sticky" | "static";
  display?: string;
  top?: string;
  left?: string;
  height?: string;
  justifyContent?: "flex-start" | "center" | "flex-end";
}

//Common properties for all elements => Defines Blueprint
interface BaseElement {
  id: string;
  type: string;
  style: ElementStyle;
  isLink?: boolean;
  url?: string;
  checked?: boolean;
  splitPosition?: "left" | "right" | "top" | "bottom" | "center";
}

interface HeadingElement extends BaseElement {
  type: "heading";
  content: string;
}

interface TextElement extends BaseElement {
  type: "text";
  content: string;
}

interface ImageElement extends BaseElement {
  type: "image";
  src: string;
  alt: string;
  justifyContent?: "flex-start" | "center" | "flex-end";
}

interface InputElement extends BaseElement {
  type: "input";
  placeholder: string;
  content: string;
  // inputLabel?: string;
  // inputType?: string;
}

interface UrlElement extends BaseElement {
  type: "productUrl";
  content: string;
  placeholder: string;
}

interface PriceElement extends BaseElement {
  type: "price";
  content: number;
  placeholder: string;
}

interface DiscountElement extends BaseElement {
  type: "discount";
  content: number;
  placeholder: string;
}

interface GstElement extends BaseElement {
  type: "gst";
  content: number;
  placeholder: string;
}

interface ButtonElement extends BaseElement {
  type: "button";
  content: string;
}

interface LinkElement extends BaseElement {
  type: "link";
  content: string;
  placeholder: string;
}

interface DividerElement extends BaseElement {
  type: "divider";
  content: string;
  placeholder: string;
}

interface VideoElement extends BaseElement {
  type: "video";
  src: string;
  alt: string;
  placeholder: string;
}

interface RadioButtonElement extends BaseElement {
  type: "radio";
  content: string;
  label?: string;
  name?: string;
  checked?: boolean;
  placeholder: string;
}

interface CheckboxElement extends BaseElement {
  type: "checkbox";
  content: string;
  label?: string;
  checked?: boolean;
  placeholder: string;
}

interface TextAreaElement extends BaseElement {
  type: "textarea";
  content?: string;
  value?: string;
  style: ElementStyle & {
    minHeight?: string;
    resize?: "none" | "both" | "horizontal" | "vertical";
  };
  placeholder: string;
}

interface SocialElement extends BaseElement {
  type: "social";
  platform:
  | "facebook"
  | "instagram"
  | "linkedin"
  | "youtube"
  | "pinterest"
  | "twitter";
  label: string;
  content?: string;
  placeholder: string;
}

interface FacebookLinkElement extends BaseElement {
  type: "facebookLink";
  label: string;
  content?: string;
  placeholder?: string;
}

interface InstagramLinkElement extends BaseElement {
  type: "instagramLink";
  label: string;
  content?: string;
  placeholder?: string;
}

interface LinkedinLinkElement extends BaseElement {
  type: "linkedinLink";
  label: string;
  content?: string;
  placeholder?: string;
}

interface YoutubeLinkElement extends BaseElement {
  type: "youtubeLink";
  label: string;
  content?: string;
  placeholder?: string;
}

interface PintrestLinkElement extends BaseElement {
  type: "pinterestLink";
  label: string;
  content?: string;
  placeholder?: string;
}

interface TwitterLinkElement extends BaseElement {
  type: "twitterLink";
  label: string;
  content?: string;
  placeholder?: string;
}

interface TimerElement extends BaseElement {
  type: "timer";
  duration?: number;
  days?: number;
  hours?: number;
  minutes?: number;
  seconds?: number;
  style: ElementStyle;
  placeholder: string;
}

interface SpinWheelElement extends BaseElement {
  type: "spinwheel";
  options: string[];
  style: ElementStyle;
  placeholder: string;
}

type Element =
  | HeadingElement
  | TextElement
  | ImageElement
  | InputElement
  | UrlElement
  | PriceElement
  | DiscountElement
  | GstElement
  | ButtonElement
  | LinkElement
  | DividerElement
  | VideoElement
  | RadioButtonElement
  | CheckboxElement
  | TextAreaElement
  | SocialElement
  | FacebookLinkElement
  | InstagramLinkElement
  | LinkedinLinkElement
  | YoutubeLinkElement
  | PintrestLinkElement
  | TwitterLinkElement
  | TimerElement
  | SpinWheelElement;

interface TemplateBuilderProps {
  template?: any;
  onSave?: (template: any) => void;
}

const TemplateBuilder: React.FC<TemplateBuilderProps> = ({
  template,
  onSave,
}) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.user?.user);

  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [timerRunning, setTimerRunning] = useState<boolean>(true);
  const [timerResetKey, setTimerResetKey] = useState<number>(0);
  const [radioLayout, setRadioLayout] = useState<"row" | "column">("row");
  const [checkboxLayout, setCheckBoxLayout] = useState<"row" | "column">("row");
  const [socialLayout, setSocialLayout] = useState<"row" | "column">("row");
  const [isFullScreen, setIsFullScreen] = useState<boolean>(false);
  const [floatPosition, setFloatPosition] = useState<
    | "bottom-right"
    | "bottom-left"
    | "top-right"
    | "top-left"
    | "center"
    | "custom"
    | "left"
    | "right"
    | "top"
    | "bottom"
  >("center");
  const [history, setHistory] = useState<Element[][]>([]);
  const [canvasBorderRadius, setCanvasBorderRadius] = useState("1%");

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"desktop" | "mobile">("desktop");
  const [mainColor, setMainColor] = useState<string>("#2596be");
  const [backgroundType, setBackgroundType] = useState<string>("solid");
  const [gradientStart, setGradientStart] = useState<string>("#6B21A8");
  const [gradientEnd, setGradientEnd] = useState<string>("#3B82F6");
  const [mainFont, setMainFont] = useState<string>("Arial");
  const [secondaryFont, setSecondaryFont] = useState<string>("Sans-serif");
  const [status, setStatus] = useState<string>("draft");
  const [templateName, setTemplateName] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [subCategory, setSubCategory] = useState<string>("");
  const isFloatingBar = floatPosition === "top" || floatPosition === "bottom";
  const isSideBar = floatPosition === "left" || floatPosition === "right";
  const [description, setDescription] = useState<string>("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedTeaserImage, setSelectedTeaserImage] = useState<File | null>(
    null
  );
  const [teaserPreviewUrl, setTeaserPreviewUrl] = useState<string | null>(null);
  const [showDraftConfirmation, setShowDraftConfirmation] =
    useState<boolean>(false);
  const [pendingSaveStatus, setPendingSaveStatus] = useState<string>("draft");
  const [selectedGoals, setSelectedGoals] = useState<any[]>([]);
  const [selectedIndustries, setSelectedIndustries] = useState<any[]>([]);
  const [campaignType, setCampaignType] = useState([]);
  const [campaignActions, setCampaignActions] = useState<any>([]);
  const [filteredActions, setFilteredActions] = useState<any>([]);

  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [centerMaximized, setCenterMaximized] = useState(false);

  const [currentPage, setCurrentPage] = useState<"main-page" | "teaser-page">("main-page");
  const [teaserText, setTeaserText] = useState<string>("Show Offer");

  const [elements, setElements] = useState<Element[]>([]);
  const canvasRef = useRef<HTMLDivElement>(null);

  const renderTeaserPreview = (isMobile: boolean) => {
    let text = teaserText || 'Show Offer';
    if (text === 'Still Interested?' || text === 'Still Interested') {
      text = 'Show Offer';
    }

    const subCat = (subCategory || '').toLowerCase();
    const name = (templateName || '').toLowerCase();
    if ((subCat.includes('black friday') || name.includes('black friday')) && !teaserText) {
      text = 'Black Friday Deal';
    }

    return (
      <div
        className="z-10 flex items-center shadow-lg transition-all duration-300 font-sans select-none pointer-events-auto"
        style={{
          background: mainColor,
          color: '#FFFFFF',
          borderRadius: '0.5rem',
          padding: isMobile ? '4px 10px' : '6px 16px',
          marginBottom: isMobile ? '12px' : '16px',
          marginLeft: isMobile ? '12px' : '16px',
          fontSize: isMobile ? '10px' : '14px',
          fontWeight: '600',
          boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
          border: '1px solid rgba(255,255,255,0.15)',
          display: 'flex',
          alignItems: 'center',
          gap: isMobile ? '6px' : '10px',
        }}
      >
        <span style={{ color: '#FFFFFF', whiteSpace: 'nowrap' }}>{text}</span>
        <span
          style={{
            width: '1px',
            height: isMobile ? '10px' : '14px',
            backgroundColor: 'rgba(255,255,255,0.3)'
          }}
        />
        <span
          style={{
            fontWeight: 'bold',
            fontSize: isMobile ? '10px' : '14px',
            color: 'rgba(255,255,255,0.8)',
            cursor: 'pointer',
            paddingRight: isMobile ? '2px' : '4px'
          }}
        >
          ✕
        </span>
      </div>
    );
  };

  const getDisplayElements = (): Element[] => {
    if (isFloatingBar) {
      const allowedTypes = ["heading", "text", "button", "link", "timer"];
      return elements.filter((el) => allowedTypes.includes(el.type));
    }
    return elements;
  };

  const goals = [
    { display: "Stop cart abandonment", value: "stop-cart-abandonment" },
    { display: "Grow average order value", value: "grow-average-order-value" },
    { display: "Collect feedback", value: "collect-feedback" },
    { display: "Guide your visitors", value: "guide-your-visitors" },
    { display: "Boost conversions", value: "boost-conversions" },
    { display: "Increase sales", value: "increase-sales" },
  ];

  const industries = [
    { display: "E-commerce", value: "ecommerce" },
    { display: "Healthcare", value: "healthcare" },
    { display: "Education", value: "education" },
    { display: "Real Estate", value: "real-estate" },
    { display: "Finance", value: "finance" },
    { display: "Travel & Hospitality", value: "travel-hospitality" },
    { display: "Fitness & Wellness", value: "fitness-wellness" },
    { display: "Food & Beverage", value: "food-beverage" },
    { display: "Marketing & Advertising", value: "marketing-advertising" },
  ];

  const fontSizeOptions = [
    { label: "Extra Small", value: "12px" },
    { label: "Small", value: "14px" },
    { label: "Base", value: "16px" },
    { label: "Large", value: "18px" },
    { label: "Extra Large", value: "20px" },
    { label: "2XL", value: "24px" },
    { label: "3XL", value: "28px" },
    { label: "4XL", value: "32px" },
  ];

  const fontFamilyOptions = [
    { label: "Arial", value: "Arial" },
    { label: "Helvetica", value: "Helvetica" },
    { label: "Times New Roman", value: "Times New Roman" },
    { label: "Georgia", value: "Georgia" },
    { label: "Verdana", value: "Verdana" },
    { label: "Poppins", value: "Poppins" },
  ];

  const fontWeightOptions = [
    { label: "Normal", value: "normal" },
    { label: "Medium", value: "500" },
    { label: "Semi Bold", value: "600" },
    { label: "Bold", value: "bold" },
    { label: "Extra Bold", value: "800" },
  ];

  //Categories => Getting Campaign Types from Backend
  const getType = async () => {
    try {
      const campaignType: any = await apiCall.get(
        "/campaign/get-campaign-type"
      );
      if (campaignType.success) {
        setCampaignType(campaignType.data || []);
      }
    } catch (error) {
      toast.error("Error fetching campaign types.");
    }
  };

  //Subcategories => Getting Subcategories Type from Backend
  const getTAction = async () => {
    try {
      const campaignType: any = await apiCall.get(
        "/campaign/get-campaign-action"
      );
      if (campaignType.success) {
        setCampaignActions(campaignType.data || []);
      }
    } catch (error) {
      toast.error("Error fetching campaign actions.");
    }
  };

  // Added useCallback for click handling
  const handleElementClick = useCallback(
    (id: string, event: React.MouseEvent) => {
      event.stopPropagation();
      event.preventDefault();
      setSelectedId(id);
      console.log("Element clicked:", id);
    },
    []
  );

  const handleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullScreen(true);
    } else {
      document.exitFullscreen();
      setIsFullScreen(false);
    }
  };

  const handleCross = () => {
    console.log("Cross button is Clicked");
    setElements([]);
  };

  const getEmbedUrl = (url: string) => {
    try {
      if (url.includes("youtube.com/watch?v=")) {
        const videoId = url.split("v=")[1].split("&")[0];
        return `https://www.youtube.com/embed/${videoId}`;
      }
      if (url.includes("youtu.be/")) {
        const videoId = url.split("youtu.be/")[1].split(/[?&]/)[0];
        return `https://www.youtube.com/embed/${videoId}`;
      }
      if (url.includes("youtube.com/embed/")) {
        return url;
      }
      if (url.includes("vimeo.com/") && !url.includes("player.vimeo.com")) {
        const videoId = url.split("vimeo.com/")[1].split(/[?/]/)[0];
        return `https://player.vimeo.com/video/${videoId}`;
      }
      if (url.includes("player.vimeo.com/video/")) {
        return url;
      }
      if (url.includes("dailymotion.com/video/")) {
        const videoId = url.split("dailymotion.com/video/")[1].split("_")[0];
        return `https://www.dailymotion.com/embed/video/${videoId}`;
      }
      if (url.includes("dai.ly/")) {
        const videoId = url.split("dai.ly/")[1].split(/[?/]/)[0];
        return `https://www.dailymotion.com/embed/video/${videoId}`;
      }
      if (url.includes("dailymotion.com/embed/video/")) {
        return url;
      }
      return url;
    } catch {
      return url;
    }
  };

  useEffect(() => {
    if (
      subCategory === "Spin and win Coupon wheel" &&
      !elements.some((el) => el.type === "spinwheel")
    ) {
      const newId = `spinwheel-${Date.now()}`;
      const newElement: SpinWheelElement = {
        id: newId,
        type: "spinwheel",
        options: ["Option 1", "Option 2", "Option 3", "Option 4"],
        style: {
          marginBottom: "16px",
          position: "relative",
        },
        placeholder: "Spin and Win",
      };
      setElements((prev) => [newElement, ...prev]);
    }
    // eslint-disable-next-line
  }, [subCategory]);

  // When CowntDown Timer subcategory is selected, set default elements to only a timer
  useEffect(() => {
    if (
      subCategory === "CowntDown Timer" &&
      !template &&
      !elements.some((el) => el.type === "timer")
    ) {
      const timerElement: TimerElement = {
        id: `timer-${Date.now()}`,
        type: "timer",
        placeholder: "00:05:00",
        duration: 300,
        hours: 0,
        minutes: 5,
        seconds: 0,
        style: {
          backgroundColor: "#FACC15",
          color: "#4C1D95",
          fontSize: "16px",
          fontFamily: "Arial",
          fontWeight: "600",
          padding: "12px",
          borderRadius: "12px",
          border: "none",
          width: "100%",
          marginBottom: "16px",
          position: "relative",
        },
      };
      setElements([timerElement]);
    }
    // eslint-disable-next-line
  }, [subCategory]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!selectedId) {
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        moveElement(selectedId, "up");
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        moveElement(selectedId, "down");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedId]);

  useEffect(() => {
    getType();
    getTAction();
    const onFullScreenChange = () => {
      setIsFullScreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", onFullScreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFullScreenChange);
  }, []);

  useEffect(() => {
    if (category) {
      const filtered = campaignActions.filter(
        (action: any) => action.campaignTypeName === category
      );
      setFilteredActions(filtered);
    } else {
      setFilteredActions([]);
    }
  }, [category, campaignActions]);

  // Set default elements with position: relative
  useEffect(() => {
    if (!template && elements.length === 0) {
      console.log(
        "TemplateBuilder - Setting default elements for new template"
      );
      const defaultElements: Element[] = [
        {
          id: "heading-1",
          type: "heading",
          content: "Welcome to Our Special Offer!",
          style: {
            color: "#FFFFFF",
            fontSize: "24px",
            fontFamily: "Arial",
            fontWeight: "bold",
            textAlign: "center",
            marginBottom: "16px",
            position: "relative", // Added for drag consistency
          },
        },
        {
          id: "subheading-1",
          type: "text",
          content: "Get amazing deals today with our exclusive discount",
          style: {
            color: "#FFFFFF",
            fontSize: "16px",
            fontFamily: "Sans-serif",
            textAlign: "center",
            marginBottom: "24px",
            position: "relative", // Added
          },
        },
        {
          id: "button-1",
          type: "button",
          content: "Claim Offer Now",
          style: {
            backgroundColor: "#FACC15",
            color: "#4C1D95",
            fontSize: "16px",
            fontFamily: "Arial",
            fontWeight: "600",
            padding: "12px 24px",
            borderRadius: "25px",
            border: "none",
            cursor: "pointer",
            width: "100%",
            marginBottom: "16px",
            position: "relative", // Added
          },
        },
        {
          id: "link-1",
          type: "link",
          placeholder: "",
          content: "No thanks, maybe later",
          style: {
            color: "#FFFFFF",
            fontSize: "14px",
            fontFamily: "Sans-serif",
            textAlign: "center",
            cursor: "pointer",
            textDecoration: "underline",
            position: "relative", // Added
          },
        },
      ];
      setElements(defaultElements);
      setHistory([]);
    }
  }, [template, elements.length]);

  // Add position: relative when loading template elements
  useEffect(() => {
    console.log("TemplateBuilder - Template prop changed:", template);
    console.log("TemplateBuilder - Template prop type:", typeof template);
    console.log(
      "TemplateBuilder - Template prop keys:",
      template ? Object.keys(template) : "null"
    );
    if (template) {
      console.log("TemplateBuilder - Loading template data:", {
        templateName: template.templateName,
        category: template.category,
        subCategory: template.subCategory,
        elements: template.elements,
        elementsLength: template.elements?.length,
      });

      setTemplateName(template.templateName || "");
      setCategory(template.category || "");
      setSubCategory(template.subCategory || "");
      setDescription(template.description || "");
      setStatus(template.status || "draft");
      const loadedColor = template.mainColor || "#6B21A8";
      setMainColor(loadedColor);
      if (loadedColor.startsWith("linear-gradient")) {
        setBackgroundType("gradient");
        const colors = loadedColor.match(/#[0-9a-fA-F]{6}/g);
        if (colors && colors.length >= 2) {
          setGradientStart(colors[0]);
          setGradientEnd(colors[1]);
        }
      } else {
        setBackgroundType("solid");
        setGradientStart(loadedColor);
      }
      setMainFont(template.mainFont || "Arial");
      setSecondaryFont(template.secondaryFont || "Sans-serif");
      setCanvasBorderRadius(template.canvasBorderRadius || "1%");
      if (template.floatPosition) {
        setFloatPosition(template.floatPosition);
      }

      setSelectedGoals(
        template?.goal?.length
          ? template.goal.map((val: string) => ({
            value: val,
            label: goals.find((g) => g.value === val)?.display || val,
          }))
          : []
      );

      setSelectedIndustries(
        template?.industry?.length
          ? template.industry.map((val: string) => ({
            value: val,
            label: industries.find((i) => i.value === val)?.display || val,
          }))
          : []
      );

      if (
        template.elements &&
        Array.isArray(template.elements) &&
        template.elements.length > 0
      ) {
        console.log(
          "TemplateBuilder - Setting template elements:",
          template.elements
        );
        setElements(
          template.elements.map((el: any) => ({
            ...el,
            style: { ...el.style, position: "relative" }, // Add position: relative
          }))
        );
      } else {
        console.log("TemplateBuilder - No elements found, setting empty array");
        setElements([]);
        setHistory([]);
      }

      if (template.previewImage) {
        setPreviewUrl(template.previewImage);
      }

      if (template.teaserImage) {
        setTeaserPreviewUrl(template.teaserImage);
      }
    }
  }, [template]);

  const selectedElement = elements.find((el) => el.id === selectedId);

  const saveState = useCallback(() => {
    setHistory((prev) => [...prev, [...elements]]); // Snapshot current elements (shallow copy to avoid ref issues)
  }, [elements]);

  const moveElement = (id: string, direction: "up" | "down") => {
    saveState();
    setElements((prev) => {
      const index = prev.findIndex((el) => el.id === id);
      if (index === -1) return prev;

      const newIndex = direction === "up" ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= prev.length) return prev;

      const newElements = [...prev];
      const [movedItem] = newElements.splice(index, 1);
      newElements.splice(newIndex, 0, movedItem);
      return newElements;
    });
  };

  const updateElement = (id: string, updates: Partial<Element>) => {
    saveState();
    setElements(
      elements.map((el: any) => (el.id === id ? { ...el, ...updates } : el))
    );
  };

  const deleteElement = (id: string) => {
    saveState();
    setElements(elements.filter((el) => el.id !== id));
    if (selectedId === id) {
      setSelectedId(null);
    }
  };

  const addElement = (
    type:
      | "heading"
      | "text"
      | "image"
      | "input"
      | "button"
      | "link"
      | "divider"
      | "video"
      | "radio"
      | "checkbox"
      | "feedback"
      | "timer"
      | "spinwheel"
  ) => {
    if (isFloatingBar) {
      const allowedTypes = ["heading", "text", "button", "link", "timer"];
      if (!allowedTypes.includes(type)) {
        toast.warning("This element is not suitable for Floating Bar");
        return;
      }
    }
    saveState();
    if (type === "radio") {
      const groupId = `radio-group-${Date.now()}`;
      const newElements: RadioButtonElement[] = [
        {
          id: `radio-${Date.now()}-1`,
          type: "radio",
          content: "Option 1",
          placeholder: "Option 1",
          label: "Option 1",
          name: groupId,
          checked: false,
          style: {
            margin: "8px 0",
            position: "relative",
          },
        },
        {
          id: `radio-${Date.now()}-2`,
          type: "radio",
          content: "Option 2",
          placeholder: "Option 2",
          label: "Option 2",
          name: groupId,
          checked: false,
          style: {
            margin: "8px 0",
            position: "relative",
          },
        },
        {
          id: `radio-${Date.now()}-3`,
          type: "radio",
          content: "Option 3",
          placeholder: "Option 3",
          label: "Option 3",
          name: groupId,
          checked: false,
          style: {
            margin: "8px 0",
            position: "relative",
          },
        },
      ];
      setElements([...elements, ...newElements]);
      setSelectedId(newElements[0].id);
    }

    if (type === "checkbox") {
      const newElements: CheckboxElement[] = [
        {
          id: `checkbox-${Date.now()}-1`,
          type: "checkbox",
          content: "Option 1",
          placeholder: "Option 1",
          label: "Option 1",
          checked: false,
          style: {
            margin: "8px 0",
            position: "relative",
          },
        },
        {
          id: `checkbox-${Date.now()}-2`,
          type: "checkbox",
          content: "Option 2",
          placeholder: "Option 2",
          label: "Option 2",
          checked: false,
          style: {
            margin: "8px 0",
            position: "relative",
          },
        },
        {
          id: `checkbox-${Date.now()}-3`,
          type: "checkbox",
          content: "Option 3",
          placeholder: "Option 3",
          label: "Option 3",
          checked: false,
          style: {
            margin: "8px 0",
            position: "relative",
          },
        },
      ];
      setElements([...elements, ...newElements]);
      setSelectedId(newElements[0].id);
    }

    if (type === "feedback") {
      const newElements: Element[] = [
        {
          id: `feedback-${Date.now()}-name`,
          type: "input",
          content: "",
          placeholder: "Enter your name",
          style: {
            width: "100%",
            padding: "12px",
            borderRadius: "8px",
            border: "1px solid #ddd",
            marginBottom: "16px",
            fontSize: "16px",
            position: "relative",
            color: "#FFFFFF",
          },
        },
        {
          id: `feedback-${Date.now()}-reason`,
          type: "input",
          content: "",
          placeholder: "Enter your Reason",
          style: {
            width: "100%",
            padding: "12px",
            borderRadius: "8px",
            border: "1px solid #ddd",
            marginBottom: "16px",
            fontSize: "16px",
            position: "relative",
            color: "#FFFFFF",
          },
        },
        {
          id: `feedback-${Date.now()}-description`,
          type: "textarea",
          content: "",
          placeholder: "Describe your experience",
          style: {
            width: "100%",
            padding: "12px",
            borderRadius: "8px",
            border: "1px solid #ddd",
            marginBottom: "16px",
            fontSize: "16px",
            minHeight: "120px",
            resize: "vertical",
            position: "relative",
            color: "#FFFFFF",
            backgroundColor: "transparent",
          },
        },
        {
          id: `feedback-${Date.now()}-submit`,
          type: "button",
          content: "Submit Feedback",
          style: {
            backgroundColor: "#FACC15",
            color: "#4C1D95",
            fontSize: "16px",
            fontFamily: mainFont,
            fontWeight: "600",
            padding: "12px 24px",
            borderRadius: "25px",
            border: "none",
            cursor: "pointer",
            width: "100%",
            marginBottom: "16px",
            position: "relative",
          },
        },
      ];
      setElements([...elements, ...newElements]);
      setSelectedId(newElements[0].id);
    }

    if (type === "timer") {
      const newId = `timer-${Date.now()}`;
      const newElement: TimerElement = {
        id: newId,
        type: "timer",
        placeholder: "Timer",
        duration: 300,
        style: {
          backgroundColor: "#FACC15",
          color: "#4C1D95",
          fontSize: "18px",
          fontWeight: "bold",
          textAlign: "center",
          padding: "8px 0",
          borderRadius: "8px",
          marginBottom: "16px",
          position: "relative",
        },
      };
      setElements([newElement, ...elements]);
      setSelectedId(newId);
      return;
    }

    if (type === "spinwheel") {
      const newId = `spinwheel-${Date.now()}`;
      const newElement: SpinWheelElement = {
        id: newId,
        type: "spinwheel",
        placeholder: "Spin and Win",
        options: ["Option 1", "Option 2", "Option 3", "Option 4"],
        style: {
          marginBottom: "16px",
          position: "relative",
        },
      };
      setElements([newElement, ...elements]);
      setSelectedId(newId);
      return;
    } else {
      const newId = `${type}-${Date.now()}`;
      let newElement: Element;
      switch (type) {
        case "heading":
          newElement = {
            id: newId,
            type: "heading",
            content: "New Heading",
            style: {
              color: "#FFFFFF",
              fontSize: "24px",
              fontFamily: mainFont,
              fontWeight: "bold",
              textAlign: "center",
              marginBottom: "16px",
              position: "relative", // Added
            },
          };
          break;

        case "text":
          newElement = {
            id: newId,
            type: "text",
            content: "New text paragraph",
            style: {
              color: "#FFFFFF",
              fontSize: "16px",
              fontFamily: secondaryFont,
              textAlign: "center",
              marginBottom: "16px",
              position: "relative", // Added
            },
          };
          break;

        case "image":
          newElement = {
            id: newId,
            type: "image",
            src: "https://via.placeholder.com/400x200",
            alt: "placeholder",
            style: {
              width: "100%",
              margin: "16px 0",
              borderRadius: "8px",

              position: "relative", // Added
            },
          };
          break;

        case "input":
          saveState();
          const inputId = `input-${Date.now()}`;
          const buttonId = `button-${Date.now()}-submit`;
          const newElements: (InputElement | ButtonElement)[] = [
            {
              id: inputId,
              type: "input",
              content: "",
              placeholder: "Enter your email...",
              style: {
                width: "100%",
                padding: "12px",
                borderRadius: "8px",
                border: "1px solid #ddd",
                marginBottom: "8px",
                fontSize: "16px",
                position: "relative",
              },
            },
            {
              id: buttonId,
              type: "button",
              content: "Submit",
              style: {
                backgroundColor: "#FACC15",
                color: "#4C1D95",
                fontSize: "16px",
                fontFamily: mainFont,
                fontWeight: "600",
                padding: "12px 24px",
                borderRadius: "25px",
                border: "none",
                cursor: "pointer",
                width: "100%",
                marginBottom: "16px",
                position: "relative",
              },
            },
          ];
          setElements([...elements, ...newElements]);
          setSelectedId(inputId);
          return;

        case "button":
          newElement = {
            id: newId,
            type: "button",
            content: "Click Me",
            style: {
              backgroundColor: "#FACC15",
              color: "#4C1D95",
              fontSize: "16px",
              fontFamily: mainFont,
              fontWeight: "600",
              padding: "12px 24px",
              borderRadius: "25px",
              border: "none",
              cursor: "pointer",
              width: "100%",
              marginBottom: "16px",
              position: "relative", // Added
            },
          };
          break;

        case "link":
          newElement = {
            id: newId,
            type: "link",
            placeholder: "Click Here",
            content: "No thanks, maybe later",
            style: {
              color: "#FFFFFF",
              fontSize: "14px",
              fontFamily: secondaryFont,
              textAlign: "center",
              cursor: "pointer",
              textDecoration: "underline",
              position: "relative", // Added
            },
          };
          break;

        case "divider":
          newElement = {
            id: newId,
            type: "divider",
            content: "Divider",
            placeholder: "Divider",
            style: {
              border: "1px solid #FFFFFF",
              margin: "16px 0",
              position: "relative",
            },
          };
          break;

        case "video":
          newElement = {
            id: newId,
            type: "video",
            src: "https://www.w3schools.com/html/mov_bbb.mp4",
            placeholder: "Select Video",
            alt: "Sample Video",
            style: {
              width: "100%",
              margin: "16px 0",
              borderRadius: "8px",
              position: "relative",
            },
          };
          break;

        default:
          throw new Error(`Unsupported element type: ${type}`);
      }
      setElements([...elements, newElement]);
      setSelectedId(newId);
    }
  };

  const addProductElement = (
    type: "productUrl" | "price" | "discount" | "gst"
  ) => {
    if (isFloatingBar) {
      toast.warning("This element is not suitable for Floating Bar");
      return;
    }
    saveState();
    const newId = `${type}-${Date.now()}`;
    let newElement: Element | any;

    switch (type) {
      case "productUrl":
        newElement = {
          id: newId,
          type: "productUrl",
          inputType: "text",
          label: "URL",
          placeholder: "Enter URL",
          content: "",
          style: {
            width: "100%",
            padding: "12px",
            borderRadius: "8px",
            border: "1px solid #ddd",
            marginBottom: "16px",
            fontSize: "16px",
            color: "#FFFFFF",
            position: "relative",
          },
        };
        break;
      case "price":
        newElement = {
          id: newId,
          type: "price",
          inputType: "number",
          label: "Price",
          placeholder: "Enter Price",
          content: "",
          style: {
            width: "100%",
            padding: "12px",
            borderRadius: "8px",
            border: "1px solid #ddd",
            marginBottom: "16px",
            fontSize: "16px",
            color: "#FFFFFF",
            position: "relative",
          },
        };
        break;
      case "discount":
        newElement = {
          id: newId,
          type: "discount",
          inputType: "number",
          label: "Discount(%)",
          placeholder: "Enter Discount (%)",
          content: "",
          style: {
            width: "100%",
            padding: "12px",
            borderRadius: "8px",
            border: "1px solid #ddd",
            marginBottom: "16px",
            fontSize: "16px",
            color: "#FFFFFF",
            position: "relative",
          },
        };
        break;
      case "gst":
        newElement = {
          id: newId,
          type: "gst",
          inputType: "number",
          label: "GST(%)",
          placeholder: "Enter GST (%)",
          content: "",
          style: {
            width: "100%",
            padding: "12px",
            borderRadius: "8px",
            border: "1px solid #ddd",
            marginBottom: "16px",
            fontSize: "16px",
            color: "#FFFFFF",
            position: "relative",
          },
        };
        break;
      default:
        return;
    }
    setElements([...elements, newElement]);
    setSelectedId(newId);
  };

  const addSocialElement = (platform: SocialElement["platform"]) => {
    if (isFloatingBar) {
      toast.warning("This element is not suitable for Floating Bar");
      return;
    }
    saveState();
    const newId = `social-${platform}-${Date.now()}`;
    let newElement: SocialElement;
    switch (platform) {
      case "facebook":
        newElement = {
          id: newId,
          type: "social",
          platform: "facebook",
          label: "Facebook",
          placeholder: "Facebook",
          content: "URL",
          style: {
            backgroundColor: "#f3f4f6",
            width: "40px",
            height: "40px",
            display: "flex",
            cursor: "pointer",
          },
        };
        break;
      case "instagram":
        newElement = {
          id: newId,
          type: "social",
          platform: "instagram",
          label: "Instagram",
          placeholder: "Instaram",
          content: "URL",
          style: {
            backgroundColor: "#f3f4f6",
            width: "40px",
            height: "40px",
            display: "flex",
            cursor: "pointer",
          },
        };
        break;
      case "linkedin":
        newElement = {
          id: newId,
          type: "social",
          platform: "linkedin",
          label: "Linkedin",
          placeholder: "Linkedin",
          content: "URL",
          style: {
            backgroundColor: "#f3f4f6",
            width: "40px",
            height: "40px",
            display: "flex",
            cursor: "pointer",
          },
        };
        break;
      case "youtube":
        newElement = {
          id: newId,
          type: "social",
          platform: "youtube",
          label: "Youtube",
          placeholder: "Youtube",
          content: "URL",
          style: {
            backgroundColor: "#f3f4f6",
            width: "40px",
            height: "40px",
            display: "flex",
            cursor: "pointer",
          },
        };
        break;
      case "pinterest":
        newElement = {
          id: newId,
          type: "social",
          platform: "pinterest",
          label: "Pinterest",
          placeholder: "Pinterest",
          content: "URL",
          style: {
            backgroundColor: "#f3f4f6",
            width: "40px",
            height: "40px",
            display: "flex",
            cursor: "pointer",
          },
        };
        break;
      case "twitter":
        newElement = {
          id: newId,
          type: "social",
          platform: "twitter",
          label: "Twitter",
          placeholder: "Twitter",
          content: "URL",
          style: {
            backgroundColor: "#f3f4f6",
            width: "40px",
            height: "40px",
            display: "flex",
            cursor: "pointer",
          },
        };
        break;
      default:
        return;
    }
    setElements([...elements, newElement]);
    setSelectedId(newId);
  };

  const iconMap: Record<SocialElement["platform"], JSX.Element> = {
    facebook: <Facebook size={16} />,
    instagram: <Instagram size={16} />,
    linkedin: <Linkedin size={16} />,
    youtube: <Youtube size={16} />,
    pinterest: <MessageCircleHeart size={16} />,
    twitter: <Twitter size={16} />,
  };

  const getFloatStyle = (
    position: typeof floatPosition,
    mode: "canvas" | "preview" = "preview"
  ): React.CSSProperties => {
    const isCanvas = mode === "canvas";
    switch (position) {
      case "top":
        return {
          position: isCanvas ? "absolute" : "fixed",
          top: 0,
          left: 0,
          right: 0,
          width: "100%",
          zIndex: 1000,
        };
      case "bottom":
        return {
          position: isCanvas ? "absolute" : "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          width: "100%",
          zIndex: 1000,
        };
      case "bottom-right":
        return {
          position: isCanvas ? "absolute" : "fixed",
          bottom: 0,
          right: 0,
          zIndex: 1000,
        };
      case "bottom-left":
        return {
          position: isCanvas ? "absolute" : "fixed",
          bottom: 0,
          left: 0,
          marginLeft: 24,
          zIndex: 1000,
        };
      case "top-right":
        return {
          position: isCanvas ? "absolute" : "fixed",
          top: 0,
          right: 0,
          zIndex: 1000,
        };
      case "top-left":
        return {
          position: isCanvas ? "absolute" : "fixed",
          top: 0,
          left: 0,
          marginLeft: 24,
          zIndex: 1000,
        };
      case "center":
        return {
          position: isCanvas ? "absolute" : "fixed",
          top: "50%",
          left: "50%",
          zIndex: 1000,
        };
      case "custom":
        return {
          position: isCanvas ? "absolute" : "fixed",
          top: 100,
          left: 100,
          zIndex: 1000,
        };
      default:
        return {};
    }
  };

  const getSidebarStyle = (
    position: string,
    canvasBorderRadius: string,
    mode: "canvas" | "preview" = "canvas"
  ): React.CSSProperties => {
    const isCanvas = mode === "canvas";
    const widthVal = isCanvas ? "300px" : "100%";
    const maxWidthVal = isCanvas ? undefined : "360px";
    const posVal = isCanvas ? "absolute" : "fixed";
    const gapVal = "0px";

    switch (position) {
      case "right":
        return {
          position: posVal,
          right: 0,
          top: 0,
          bottom: 0,
          width: widthVal,
          maxWidth: maxWidthVal,
          height: isCanvas ? "100%" : "100vh",
          maxHeight: isCanvas ? "100%" : "100vh",
          borderRadius: "0",
          overflowY: "auto",
          boxShadow: "2px 0 16px rgba(0,0,0,0.08)",
        };
      case "top-left":
        return {
          position: posVal,
          left: gapVal,
          top: gapVal,
          marginLeft: "24px",
          width: widthVal,
          maxWidth: maxWidthVal,
          height: "auto",
          maxHeight: isCanvas ? "100%" : "100vh",
          borderRadius: canvasBorderRadius,
          overflowY: "auto",
          boxShadow: "2px 2px 16px rgba(0,0,0,0.08)",
        };
      case "bottom-left":
        return {
          position: posVal,
          left: gapVal,
          bottom: gapVal,
          marginLeft: "24px",
          width: widthVal,
          maxWidth: maxWidthVal,
          height: "auto",
          maxHeight: isCanvas ? "100%" : "100vh",
          borderRadius: canvasBorderRadius,
          overflowY: "auto",
          boxShadow: "2px 2px 16px rgba(0,0,0,0.08)",
        };
      case "top-right":
        return {
          position: posVal,
          right: gapVal,
          top: gapVal,
          width: widthVal,
          maxWidth: maxWidthVal,
          height: "auto",
          maxHeight: isCanvas ? "100%" : "100vh",
          borderRadius: canvasBorderRadius,
          overflowY: "auto",
          boxShadow: "2px 2px 16px rgba(0,0,0,0.08)",
        };
      case "bottom-right":
        return {
          position: posVal,
          right: gapVal,
          bottom: gapVal,
          width: widthVal,
          maxWidth: maxWidthVal,
          height: "auto",
          maxHeight: isCanvas ? "100%" : "100vh",
          borderRadius: canvasBorderRadius,
          overflowY: "auto",
          boxShadow: "2px 2px 16px rgba(0,0,0,0.08)",
        };
      case "left":
      default:
        return {
          position: posVal,
          left: 0,
          top: 0,
          bottom: 0,
          width: widthVal,
          maxWidth: maxWidthVal,
          height: isCanvas ? "100%" : "100vh",
          maxHeight: isCanvas ? "100%" : "100vh",
          borderRadius: "0",
          overflowY: "auto",
          boxShadow: "2px 0 16px rgba(0,0,0,0.08)",
        };
    }
  };

  const handleTeaserImageUpload = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    console.log("Teaser image upload - File selected:", file);
    if (file) {
      setSelectedTeaserImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setTeaserPreviewUrl(e.target?.result as string);
        console.log("Teaser image upload - Preview URL set");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageUpload = (
    event: React.ChangeEvent<HTMLInputElement>,
    elementId: string
  ) => {
    const file = event.target.files?.[0];
    console.log("Element image upload - File selected:", file);
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        updateElement(elementId, { src: dataUrl } as Partial<ImageElement>);
        console.log(
          "Element image upload - Image src updated for element:",
          elementId
        );
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImagePreviewImageUpload = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (saveStatus: string = "draft") => {
    const statusToSave = saveStatus === "published" ? "draft" : saveStatus;

    if (statusToSave === "draft") {
      setPendingSaveStatus(statusToSave);
      setShowDraftConfirmation(true);
      return;
    }
    await performSave(statusToSave);
  };

  const performSave = async (saveStatus: string = "draft") => {
    // console.log('perform saeve: ', saveStatus)
    try {
      // console.log("Elements before save:", elements);
      if (!templateName.trim()) {
        toast.error("Template name is required");
        return;
      }
      if (selectedGoals.length === 0) {
        toast.error("Please select at least one goal");
        return;
      }
      if (selectedIndustries.length === 0) {
        toast.error("Please select at least one industry");
        return;
      }

      if (!category) {
        toast.error("Please select a category");
        return;
      }

      if (!subCategory) {
        toast.error("Please select a sub-category");
        return;
      }

      const formData = new FormData();
      formData.append("templateName", templateName);
      formData.append("category", category);
      formData.append("subCategory", subCategory);
      formData.append("description", description);
      formData.append("status", saveStatus);
      formData.append("elements", JSON.stringify(getDisplayElements()));
      formData.append("mainColor", mainColor);
      formData.append("mainFont", mainFont);
      formData.append("canvasBorderRadius", canvasBorderRadius);
      formData.append("secondaryFont", secondaryFont);

      if (floatPosition) {
        formData.append("floatPosition", floatPosition);
      }

      if (selectedGoals.length > 0) {
        formData.append(
          "goal",
          selectedGoals.map((g: any) => g.value).join(",")
        );
      }
      if (selectedIndustries.length > 0) {
        formData.append(
          "industry",
          selectedIndustries.map((i: any) => i.value).join(",")
        );
      }

      if (selectedImage) {
        // console.log(
        //   "Saving template - Appending selectedImage to FormData:",
        //   selectedImage
        // );
        formData.append("templateImage", selectedImage);
      } else if (previewUrl) {
        // console.log(
        //   "Saving template - Appending previewUrl to FormData:",
        //   previewUrl
        // );
        formData.append("previewImage", previewUrl);
      }

      if (selectedTeaserImage) {
        // console.log(
        //   "Saving template - Appending selectedTeaserImage to FormData:",
        //   selectedTeaserImage
        // );
        formData.append("teaserImage", selectedTeaserImage);
      } else if (teaserPreviewUrl) {
        // console.log(
        //   "Saving template - Appending teaserPreviewUrl to FormData:",
        //   teaserPreviewUrl
        // );
        formData.append("teaserImage", teaserPreviewUrl);
      }

      // console.log('FormData being sent to backend: ');
      for (let pair of formData.entries()) {
        console.log(pair[0], pair[1]);
      }

      let response;
      console.log("This is Response Data: ", response);
      if (id) {
        response = await apiCall.put(`templates/edit-template/${id}`, formData);
        // console.log(response);
      } else {
        response = await apiCall.post("templates/add-template", formData);
        // console.log(response);
      }

      if (response?.data) {
        toast.success(
          `Template ${saveStatus === "draft" ? "saved as draft" : "published"
          } successfully`
        );
        if (onSave) {
          onSave(response.data.data);
        }
        if (!id) {
          navigate(`/template-details/${response?.data?._id}`);
        }
      }
    } catch (error) {
      console.error("Save failed:", error);
      toast.error("Failed to save template");
    }
    setHistory([]);
  };

  const handleConfirmDraft = async () => {
    setShowDraftConfirmation(false);
    await performSave(pendingSaveStatus);
  };

  const handleKeepEditing = () => {
    setShowDraftConfirmation(false);
  };

  const generateJSX = () => {
    const jsxElements = getDisplayElements()
      .map((element) => {
        switch (element.type) {
          case "heading":
            return `<h2 style={${JSON.stringify(element.style)}}>${element.content
              }</h2>`;
          case "text":
            return `<p style={${JSON.stringify(element.style)}}>${element.content
              }</p>`;
          case "image":
            return `<img src="${element.src}" alt="${element.alt
              }" style={${JSON.stringify(element.style)}} />`;
          case "input":
            return `<input type="text" placeholder="${element.placeholder}" 
            style={${JSON.stringify(element.style)}} />`;
          case "button":
            return `<button style={${JSON.stringify(element.style)}}>${element.content
              }</button>`;
          case "link":
            return `<a href="#" style={${JSON.stringify(element.style)}}>${element.content
              }</a>`;
          case "divider":
            return `<hr style={${JSON.stringify(element.style)}} />`;
          default:
            return "";
        }
      })
      .join("\n");

    return `import React from 'react';

const ${templateName.replace(/\s+/g, "")}Template = () => {
    return (
        <div style={{
            backgroundColor: '${mainColor}',
            padding: '2rem',
            borderRadius: '1rem',
            maxWidth: '500px',
            margin: '0 auto',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Decorative elements */}
            <div style={{
                position: 'absolute',
                top: '0',
                left: '0',
                width: '8rem',
                height: '8rem',
                backgroundColor: '#FB923C',
                borderRadius: '50%',
                transform: 'translate(-50%, -50%)',
                opacity: '0.5'
            }}></div>
            <div style={{
                position: 'absolute',
                bottom: '0',
                right: '0',
                width: '10rem',
                height: '10rem',
                backgroundColor: '#F472B6',
                borderRadius: '0 0 0 100%',
                transform: 'translate(25%, 25%)',
                opacity: '0.5'
            }}></div>

            {/* Template content */}
            ${jsxElements}
        </div>
    );
};

export default ${templateName.replace(/\s+/g, "")}Template;`;
  };

  const getMobileScaledStyle = (style: React.CSSProperties | undefined): React.CSSProperties => {
    if (!style) return {};
    if (viewMode !== "mobile") return style;

    const scaled: React.CSSProperties = { ...style };

    // Scale font size
    if (typeof style.fontSize === 'string') {
      const val = parseInt(style.fontSize, 10);
      if (!isNaN(val)) {
        scaled.fontSize = `${Math.max(12, Math.round(val * 0.7))}px`;
      }
    }

    // Scale padding
    if (typeof style.padding === 'string') {
      scaled.padding = style.padding
        .split(' ')
        .map(part => {
          const val = parseInt(part, 10);
          if (!isNaN(val)) {
            return `${Math.max(4, Math.round(val * 0.6))}px`;
          }
          return part;
        })
        .join(' ');
    }

    // Scale margin / marginBottom
    if (typeof style.marginBottom === 'string') {
      const val = parseInt(style.marginBottom, 10);
      if (!isNaN(val)) {
        scaled.marginBottom = `${Math.max(4, Math.round(val * 0.6))}px`;
      }
    }

    return scaled;
  };

  const renderElementContent = (element: Element) => {
    const scaledStyle = getMobileScaledStyle(element.style);
    return (
      <>
        {element.type === "timer" && (
          <TimerCountdown
            days={element.days}
            hours={element.hours}
            minutes={element.minutes}
            seconds={element.seconds}
            style={element.style}
            isRunning={
              selectedId === element.id ? timerRunning : true
            }
            resetKey={
              selectedId === element.id ? timerResetKey : 0
            }
          />
        )}

        {element.type === "timer" &&
          selectedId === element.id && (
            <div className="flex justify-center mt-2 gap-2">
              {!timerRunning && (
                <button
                  style={{
                    padding: "8px 24px",
                    borderRadius: "8px",
                    background: "#22c55e",
                    color: "#fff",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "16px",
                  }}
                  onClick={() => {
                    setTimerResetKey((prev) => prev + 1);
                    setTimerRunning(true);
                  }}
                >
                  Reset
                </button>
              )}
              {timerRunning && (
                <button
                  style={{
                    padding: "8px 24px",
                    borderRadius: "8px",
                    background: "#ef4444",
                    color: "#fff",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "16px",
                  }}
                  onClick={() => setTimerRunning(false)}
                >
                  Stop
                </button>
              )}
              {!timerRunning && (
                <button
                  style={{
                    padding: "8px 24px",
                    borderRadius: "8px",
                    background: "#3b82f6",
                    color: "#fff",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "16px",
                  }}
                  onClick={() => setTimerRunning(true)}
                >
                  Continue
                </button>
              )}
            </div>
          )}

        {element.type === "heading" && (
          <div style={{ width: isFloatingBar ? "auto" : "100%" }}>
            <h2
              style={{
                ...scaledStyle,
                width: isFloatingBar ? "auto" : "100%",
                display: isFloatingBar ? "inline-block" : "block",
                marginBottom: isFloatingBar ? "0px" : scaledStyle.marginBottom,
                whiteSpace: isFloatingBar ? "nowrap" : "normal",
              }}
            >
              {element.content}
            </h2>
          </div>
        )}

        {element.type === "text" && (
          <div style={{ width: isFloatingBar ? "auto" : "100%" }}>
            <p
              style={{
                ...scaledStyle,
                width: isFloatingBar ? "auto" : "100%",
                display: isFloatingBar ? "inline-block" : "block",
                marginBottom: isFloatingBar ? "0px" : scaledStyle.marginBottom,
                whiteSpace: isFloatingBar ? "nowrap" : "normal",
              }}
            >
              {element.content}
            </p>
          </div>
        )}

        {element.type === "image" && (
          <div
            style={{
              display: "flex",
              justifyContent:
                element.style.justifyContent || "flex-start",
            }}
          >
            <img
              src={element.src}
              alt={element.alt}
              style={{
                ...scaledStyle,
                width: element.style.width || "100%",
                height: element.style.height || "auto",
              }}
              className="max-w-full"
            />
          </div>
        )}

        {element.type === "input" && (
          <input
            type="text"
            placeholder={element.placeholder}
            style={scaledStyle}
            className="outline-none"
            readOnly
          />
        )}

        {element.type === "productUrl" && (
          <div>
            {(element as any).label && (
              <label
                style={{
                  display: "block",
                  color: "#fff",
                  fontSize: "14px",
                  marginBottom: "4px",
                  fontWeight: "bold",
                }}
              >
                {(element as any).label}
              </label>
            )}
            <input
              type={(element as any).inputType || "text"}
              placeholder={element.placeholder}
              style={scaledStyle}
              className="outline-none"
              value={element.content}
              onChange={(e) =>
                updateElement(element.id, {
                  value: e.target.value,
                } as Partial<UrlElement>)
              }
            />
          </div>
        )}

        {element.type === "price" && (
          <div>
            {(element as any).label && (
              <label
                style={{
                  display: "block",
                  color: "#fff",
                  fontSize: "14px",
                  marginBottom: "4px",
                  fontWeight: "bold",
                }}
              >
                {(element as any).label}
              </label>
            )}
            <input
              type={(element as any).inputType || "number"}
              placeholder={element.placeholder}
              style={scaledStyle}
              className="outline-none"
              value={element.content}
              onChange={(e) =>
                updateElement(element.id, {
                  value: e.target.value,
                } as Partial<PriceElement>)
              }
            />
          </div>
        )}

        {element.type === "discount" && (
          <div>
            {(element as any).label && (
              <label
                style={{
                  display: "block",
                  color: "#fff",
                  fontSize: "14px",
                  marginBottom: "4px",
                  fontWeight: "bold",
                }}
              >
                {(element as any).label}
              </label>
            )}
            <input
              type={(element as any).inputType || "number"}
              placeholder={element.placeholder}
              style={scaledStyle}
              className="outline-none"
              value={element.content}
              onChange={(e) =>
                updateElement(element.id, {
                  value: e.target.value,
                } as Partial<DiscountElement>)
              }
            />
          </div>
        )}

        {element.type === "gst" && (
          <div>
            {(element as any).label && (
              <label
                style={{
                  display: "block",
                  color: "#fff",
                  fontSize: "14px",
                  marginBottom: "4px",
                  fontWeight: "bold",
                }}
              >
                {(element as any).label}
              </label>
            )}
            <input
              type={(element as any).inputType || "number"}
              placeholder={element.placeholder}
              style={scaledStyle}
              className="outline-none"
              value={element.content}
              onChange={(e) =>
                updateElement(element.id, {
                  value: e.target.value,
                } as Partial<GstElement>)
              }
            />
          </div>
        )}

        {element.type === "button" && (
          <button
            style={{
              ...scaledStyle,
              width: isFloatingBar ? "auto" : element.style.width || "100%",
              marginBottom: isFloatingBar ? "0px" : scaledStyle.marginBottom,
              whiteSpace: isFloatingBar ? "nowrap" : "normal",
            }}
          >
            {element.content}
          </button>
        )}

        {element.type === "link" && (
          <a
            href="#"
            style={{
              ...scaledStyle,
              width: isFloatingBar ? "auto" : "100%",
              display: isFloatingBar ? "inline-block" : "block",
              marginBottom: isFloatingBar ? "0px" : scaledStyle.marginBottom,
              whiteSpace: isFloatingBar ? "nowrap" : "normal",
            }}
            onClick={(e) => e.preventDefault()}
          >
            {element.content}
          </a>
        )}

        {element.type === "divider" && (
          <hr style={scaledStyle} />
        )}

        {element.type === "video" && (
          <>
            {element.src &&
              (element.src.includes("youtube.com") ||
                element.src.includes("youtu.be") ||
                element.src.includes("vimeo.com") ||
                element.src.includes("dailymotion.com") ||
                element.src.includes("dai.ly")) ? (
              <iframe
                width="100%"
                height="250"
                src={getEmbedUrl(element.src)}
                title={element.alt || "Embedded video"}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={scaledStyle}
              />
            ) : (
              <video
                src={element.src}
                style={scaledStyle}
                controls
                width="100%"
              />
            )}
          </>
        )}

        {element.type === "textarea" && (
          <textarea
            content={element.content}
            placeholder={element.placeholder}
            style={scaledStyle}
            className="outline-none"
            value={element.content || ""}
            onChange={(e) =>
              updateElement(element.id, {
                value: e.target.value,
              } as Partial<TextAreaElement>)
            }
          />
        )}

        {element.type === "spinwheel" && (
          <SpinWheel
            options={element.options}
            style={scaledStyle}
          />
        )}
      </>
    );
  };

  return (
    <>
      <div className="flex h-screen bg-gray-100">
        <div className="flex-1 flex flex-col">
          <div className="bg-white border-b border-gray-200 p-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <h1 className="text-xl font-semibold">Template Builder</h1>
                <div className="flex items-center space-x-2">
                  <button
                    className={`px-3 py-1 rounded text-sm ${viewMode === "desktop"
                      ? "bg-blue-100 text-blue-600"
                      : "bg-gray-100 text-gray-600"
                      }`}
                    onClick={() => setViewMode("desktop")}
                  >
                    <Monitor size={16} />
                  </button>
                  <button
                    className={`px-3 py-1 rounded text-sm ${viewMode === "mobile"
                      ? "bg-blue-100 text-blue-600"
                      : "bg-gray-100 text-gray-600"
                      }`}
                    onClick={() => setViewMode("mobile")}
                  >
                    <Smartphone size={16} />
                  </button>
                </div>
                <div className="flex items-center space-x-2 border-l border-gray-300 pl-4">
                  <button
                    onClick={() => setCurrentPage('main-page')}
                    className={`px-3 py-1 rounded text-sm ${currentPage === 'main-page' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                  >
                    Main Popup
                  </button>
                  <button
                    onClick={() => setCurrentPage('teaser-page')}
                    className={`px-3 py-1 rounded text-sm ${currentPage === 'teaser-page' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                  >
                    Teaser
                  </button>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  className="px-3 py-1 border rounded text-sm hover:bg-gray-50"
                  onClick={handleFullScreen}
                >
                  <Maximize2 size={16} className="mr-1" />
                  {isFullScreen ? "Exit Full Screen" : "Full Screen"}
                </button>
                <button
                  className="px-3 py-1 border rounded text-sm hover:bg-gray-50"
                  onClick={() => {
                    const jsx = generateJSX();
                    navigator.clipboard.writeText(jsx);
                    toast.success("JSX code copied to clipboard");
                  }}
                >
                  <Code size={16} className="mr-1" /> Copy JSX
                </button>
              </div>
            </div>

            <div className="flex-1 flex h-[calc(100vh-64px)]">
              {/* ******************** Elements (Left Side => Add Elements to Canvas) ******************** */}
              {leftOpen && !centerMaximized && (
                <div className="relative w-80 bg-white border-r border-gray-200 overflow-y-auto mt-2">
                  <button
                    onClick={() => setLeftOpen(false)}
                    className="absolute top-2 right-2 text-gray-500 hover:text-black"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <div className="space-y-10 p-2">
                    <div>
                      <h2 className="text-lg font-semibold mb-4">
                        Template Settings
                      </h2>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Template Name
                          </label>
                          <input
                            type="text"
                            className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                            value={templateName}
                            onChange={(e) => setTemplateName(e.target.value)}
                            placeholder="Enter template name"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Category
                          </label>
                          <select
                            className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                            value={category}
                            onChange={(e) => {
                              setCategory(e.target.value);
                              setSubCategory("");
                            }}
                          >
                            <option value="">Select Category</option>
                            {campaignType.map((cat: any) => (
                              <option key={cat.value} value={cat.value}>
                                {cat.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Sub Category
                          </label>
                          <select
                            disabled={!category}
                            className={`w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none ${!category &&
                              "bg-gray-100 text-gray-500 cursor-not-allowed"
                              }`}
                            value={subCategory}
                            onChange={(e) => {
                              const val = e.target.value;
                              setSubCategory(val);
                              if (val === "Side Bar" && !["left", "right", "top-left", "bottom-left", "top-right", "bottom-right"].includes(floatPosition)) {
                                setFloatPosition("left" as any);
                              } else if (val === "Floating Bar") {
                                setFloatPosition("top" as any);
                                if (!elements.some((el) => el.type === "heading")) {
                                  setElements([
                                    {
                                      id: `heading-${Date.now()}`,
                                      type: "heading",
                                      content: "Welcome to Our Special Offer! Get amazing deals today.",
                                      style: {
                                        color: "#FFFFFF",
                                        fontSize: "16px",
                                        fontFamily: "Arial",
                                        fontWeight: "bold",
                                        textAlign: "center",
                                        marginBottom: "0px",
                                        position: "relative",
                                      },
                                    },
                                    ...elements,
                                  ]);
                                }
                              } else {
                                if (!["center", "left", "right", "top", "bottom", "top-left", "bottom-left", "top-right", "bottom-right"].includes(floatPosition)) {
                                  setFloatPosition("center" as any);
                                }
                              }
                            }}
                          >
                            <option value="">
                              {category
                                ? "Select Sub Category"
                                : "Please select a category first"}
                            </option>
                            {filteredActions.map((subcategory: any) => (
                              <option
                                key={subcategory.value}
                                value={subcategory.value}
                              >
                                {subcategory.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        {subCategory && (
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Template Position
                            </label>
                            <select
                              className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                              value={floatPosition}
                              onChange={(e) => {
                                const newPos = e.target.value as any;
                                saveState();
                                setFloatPosition(newPos);
                                if (newPos === "left" || newPos === "right") {
                                  setSubCategory("Side Bar");
                                } else if (newPos === "top" || newPos === "bottom") {
                                  setSubCategory("Floating Bar");
                                  if (!elements.some((el) => el.type === "heading")) {
                                    setElements([
                                      {
                                        id: `heading-${Date.now()}`,
                                        type: "heading",
                                        content: "Welcome to Our Special Offer! Get amazing deals today.",
                                        style: {
                                          color: "#FFFFFF",
                                          fontSize: "16px",
                                          fontFamily: "Arial",
                                          fontWeight: "bold",
                                          textAlign: "center",
                                          marginBottom: "0px",
                                          position: "relative",
                                        },
                                      },
                                      ...elements,
                                    ]);
                                  }
                                } else if (["center", "top-left", "bottom-left", "top-right", "bottom-right"].includes(newPos)) {
                                  if (subCategory === "Side Bar" || subCategory === "Floating Bar") {
                                    setSubCategory("Light Box Popup");
                                  }
                                }
                              }}
                            >
                              <option value="center">Center</option>
                              <option value="left">Left</option>
                              <option value="right">Right</option>
                              <option value="top">Top</option>
                              <option value="bottom">Bottom</option>
                              <option value="top-left">Top Left</option>
                              <option value="bottom-left">Bottom Left</option>
                              <option value="top-right">Top Right</option>
                              <option value="bottom-right">Bottom Right</option>
                            </select>
                          </div>
                        )}

                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Goal
                            <span className="text-red-500">*</span>
                          </label>
                          <Select
                            isMulti
                            options={goals.map((g) => ({
                              value: g.value,
                              label: g.display,
                            }))}
                            value={selectedGoals}
                            onChange={(selected: any) =>
                              setSelectedGoals(selected || [])
                            }
                            className="mt-1"
                            placeholder="Select Goals"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Industry <span className="text-red-500">*</span>
                          </label>
                          <Select
                            isMulti
                            options={industries.map((ind) => ({
                              value: ind.value,
                              label: ind.display,
                            }))}
                            value={selectedIndustries}
                            onChange={(selected: any) =>
                              setSelectedIndustries(selected || [])
                            }
                            className="mt-1"
                            placeholder="Select Industries"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Description
                          </label>
                          <textarea
                            className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={3}
                            placeholder="Template description"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Preview Image
                          </label>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImagePreviewImageUpload}
                            className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Teaser Image
                          </label>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleTeaserImageUpload}
                            className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            Optional: A smaller image for thumbnails and
                            previews
                          </p>
                        </div>

                        {(previewUrl || teaserPreviewUrl) && (
                          <div className="space-y-3">
                            {previewUrl && (
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">
                                  Preview Image
                                </label>
                                <div className="w-full h-24 bg-gray-100 rounded border overflow-hidden">
                                  <img
                                    src={previewUrl}
                                    alt="Preview"
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                              </div>
                            )}
                            {teaserPreviewUrl && (
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">
                                  Teaser Image
                                </label>
                                <div className="w-full h-16 bg-gray-100 rounded border overflow-hidden">
                                  <img
                                    src={teaserPreviewUrl}
                                    alt="Teaser"
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <h2 className="text-lg font-semibold mb-4">Theme</h2>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Background Type
                          </label>
                          <select
                            value={backgroundType}
                            onChange={(e) => {
                              const type = e.target.value;
                              setBackgroundType(type);
                              if (type === "solid") {
                                setMainColor(gradientStart);
                              } else {
                                setMainColor(`linear-gradient(to right, ${gradientStart}, ${gradientEnd})`);
                              }
                            }}
                            className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none mb-3"
                          >
                            <option value="solid">Solid Color</option>
                            <option value="gradient">Gradient</option>
                          </select>
                        </div>

                        {backgroundType === "solid" ? (
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Main Color
                            </label>
                            <div className="flex items-center">
                              <input
                                type="color"
                                value={mainColor.startsWith("linear-gradient") ? "#6B21A8" : mainColor}
                                onChange={(e) => {
                                  setMainColor(e.target.value);
                                  setGradientStart(e.target.value);
                                }}
                                className="w-12 h-12 p-0 border rounded cursor-pointer"
                                style={{ backgroundColor: mainColor.startsWith("linear-gradient") ? "#6B21A8" : mainColor }}
                              />
                              <span className="ml-4 text-sm">{mainColor}</span>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <div>
                              <label className="block text-sm font-medium mb-1">
                                Gradient Start Color
                              </label>
                              <div className="flex items-center">
                                <input
                                  type="color"
                                  value={gradientStart}
                                  onChange={(e) => {
                                    const start = e.target.value;
                                    setGradientStart(start);
                                    setMainColor(`linear-gradient(to right, ${start}, ${gradientEnd})`);
                                  }}
                                  className="w-12 h-12 p-0 border rounded cursor-pointer"
                                  style={{ backgroundColor: gradientStart }}
                                />
                                <span className="ml-4 text-sm">{gradientStart}</span>
                              </div>
                            </div>
                            <div>
                              <label className="block text-sm font-medium mb-1">
                                Gradient End Color
                              </label>
                              <div className="flex items-center">
                                <input
                                  type="color"
                                  value={gradientEnd}
                                  onChange={(e) => {
                                    const end = e.target.value;
                                    setGradientEnd(end);
                                    setMainColor(`linear-gradient(to right, ${gradientStart}, ${end})`);
                                  }}
                                  className="w-12 h-12 p-0 border rounded cursor-pointer"
                                  style={{ backgroundColor: gradientEnd }}
                                />
                                <span className="ml-4 text-sm">{gradientEnd}</span>
                              </div>
                            </div>
                          </div>
                        )}

                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Main Font
                          </label>
                          <select
                            className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                            value={mainFont}
                            onChange={(e) => setMainFont(e.target.value)}
                          >
                            {fontFamilyOptions.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Secondary Font
                          </label>
                          <select
                            className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                            value={secondaryFont}
                            onChange={(e) => setSecondaryFont(e.target.value)}
                          >
                            {fontFamilyOptions.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Canvas Border Radius
                        </label>
                        <div className="flex items-center space-x-2">
                          <input
                            type="range"
                            min="0"
                            max="50"
                            step="1"
                            value={
                              parseInt(canvasBorderRadius.replace("%", "")) || 1
                            }
                            onChange={(e) => {
                              const newRadius = `${e.target.value}%`;
                              saveState(); // Undo ke liye
                              setCanvasBorderRadius(newRadius);
                              setElements((prevElements) =>
                                prevElements.map((el) => ({
                                  ...el,
                                  style: {
                                    ...el.style,
                                    borderRadius: newRadius, // Saare elements sync
                                  },
                                }))
                              );
                            }}
                            className="flex-1 h-2 bg-gray-20  0 rounded-lg appearance-none cursor-pointer slider"
                            style={{
                              background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${parseInt(
                                canvasBorderRadius
                              )}%, #e5e7eb ${parseInt(
                                canvasBorderRadius
                              )}%, #e5e7eb 100%)`,
                            }}
                          />
                          <span className="text-sm font-medium w-12 text-center">
                            {canvasBorderRadius}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* ******************** Normal Elements ******************** */}
                    <div>
                      <h2 className="text-lg font-semibold mb-4">
                        Add Elements
                      </h2>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "heading");
                          }}
                          onClick={() => addElement("heading")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <Type size={16} className="mr-2" /> Heading
                        </button>
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "text");
                          }}
                          onClick={() => addElement("text")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <Type size={16} className="mr-2" /> Text
                        </button>
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "image");
                          }}
                          onClick={() => addElement("image")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <Image size={16} className="mr-2" /> Image
                        </button>
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "input");
                          }}
                          onClick={() => addElement("input")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <MousePointer size={16} className="mr-2" /> Input
                        </button>
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "button");
                          }}
                          onClick={() => addElement("button")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <MousePointer size={16} className="mr-2" /> Button
                        </button>
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "link");
                          }}
                          onClick={() => addElement("link")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <MousePointer size={16} className="mr-2" /> Link
                        </button>
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "divider");
                          }}
                          onClick={() => addElement("divider")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <Minus size={16} className="mr-2" />
                          Divider
                        </button>
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "video");
                          }}
                          onClick={() => addElement("video")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <Video size={16} className="mr-2" />
                          Video
                        </button>
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "radio");
                          }}
                          onClick={() => addElement("radio")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <Radio size={16} className="mr-2" />
                          Radio
                        </button>
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "checkbox");
                          }}
                          onClick={() => addElement("checkbox")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <Check size={16} className="mr-2" />
                          Check Box
                        </button>
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "feedback");
                          }}
                          onClick={() => addElement("feedback")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <MessageCircleCode size={16} className="mr-2" />
                          Feedback
                        </button>
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "timer");
                          }}
                          onClick={() => addElement("timer")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <Timer size={16} className="mr-2" />
                          Timer
                        </button>
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "spinwheel");
                          }}
                          onClick={() => addElement("spinwheel")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <ShipWheel size={16} className="mr-2" />
                          Spin Wheel
                        </button>
                      </div>
                    </div>

                    {/* ******************** Product Elements ******************** */}
                    <div>
                      <h2 className="text-lg font-semibold mb-4">
                        Add Product Elements
                      </h2>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "heading");
                          }}
                          onClick={() => addElement("heading")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <ShoppingCart size={16} className="mr-2" /> Name
                        </button>
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "price");
                          }}
                          onClick={() => addProductElement("price")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <ReceiptIndianRupee size={16} className="mr-2" />{" "}
                          Price
                        </button>
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "image");
                          }}
                          onClick={() => addElement("image")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <Image size={16} className="mr-2" /> Image
                        </button>
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "url");
                          }}
                          onClick={() => addProductElement("productUrl")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <Link size={16} className="mr-2" /> URL
                        </button>
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "discount");
                          }}
                          onClick={() => addProductElement("discount")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <BadgePercent size={16} className="mr-2" /> Discount
                        </button>
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "gst");
                          }}
                          onClick={() => addProductElement("gst")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <Receipt size={16} className="mr-2" /> GST
                        </button>
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "divider");
                          }}
                          onClick={() => addElement("divider")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <Minus size={16} className="mr-2" />
                          Divider
                        </button>
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "video");
                          }}
                          onClick={() => addElement("video")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <Video size={16} className="mr-2" />
                          Video
                        </button>
                      </div>
                    </div>

                    {/* ******************** Social Elements ******************** */}
                    <div>
                      <h2 className="text-lg font-semibold mb-4">
                        Add Social Links
                      </h2>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "facebook");
                          }}
                          onClick={() => addSocialElement("facebook")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <Facebook size={16} className="mr-2" />
                          Facebook
                        </button>
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "instagram");
                          }}
                          onClick={() => addSocialElement("instagram")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <Instagram size={16} className="mr-2" />
                          Instagram
                        </button>
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "linkedin");
                          }}
                          onClick={() => addSocialElement("linkedin")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <Linkedin size={16} className="mr-2" />
                          Linkedin
                        </button>
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "youtube");
                          }}
                          onClick={() => addSocialElement("youtube")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <Youtube size={16} className="mr-2" />
                          Youtube
                        </button>
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "pinterest");
                          }}
                          onClick={() => addSocialElement("pinterest")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <MessageCircleHeart size={16} className="mr-2" />
                          Pintrest
                        </button>
                        <button
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("element-type", "twitter");
                          }}
                          onClick={() => addSocialElement("twitter")}
                          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          <Twitter size={16} className="mr-2" />
                          Twitter
                        </button>
                      </div>
                    </div>

                    {/* ******************** Save and Draft Elements ******************** */}
                    <div>
                      <h2 className="text-lg font-semibold mb-4">Actions</h2>
                      <div className="space-y-2">
                        <button
                          onClick={() => handleSave("draft")}
                          className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                        >
                          <Save size={16} className="mr-2" /> Save as Draft
                        </button>
                        <button
                          onClick={() => handleSave("published")}
                          className="w-full flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition"
                        >
                          <Save size={16} className="mr-2" /> Publish Template
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {!leftOpen && !centerMaximized && (
                <button
                  onClick={() => setLeftOpen(true)}
                  className="w-5 bg-gray-100 hover:bg-gray-300 text-gray-500"
                >
                  <ChevronRight size={20} />
                </button>
              )}

              {/* ********************  (Inside Canvas => Rendering Template Elements) ******************** */}
              <div className="flex-1 bg-gray-200 flex justify-center items-start p-2 overflow-auto">
                <div
                  className={`${viewMode === "desktop" ? "w-4/4" : "w-[300px]"
                    } max-w-4xl bg-white rounded shadow relative`}
                  ref={canvasRef}
                  style={{
                    borderRadius: canvasBorderRadius,
                    overflow: "hidden",
                    minHeight:
                      subCategory === "Full Screen Welcome Mat"
                        ? "450px"
                        : "500px",
                    padding: "0px",
                    backgroundImage: `url('https://urlpt-assets.s3.ap-south-1.amazonaws.com/logo/wireframe_new.png')`,
                    backgroundRepeat: "no-repeat",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const type = e.dataTransfer.getData("element-type");
                    if (type) {
                      saveState();
                      if (
                        [
                          "heading",
                          "text",
                          "image",
                          "input",
                          "button",
                          "link",
                          "divider",
                          "video",
                          "radio",
                          "checkbox",
                          "feedback",
                        ].includes(type)
                      ) {
                        addElement(type as any);
                      }
                      if (
                        ["productUrl", "price", "discount", "gst"].includes(
                          type
                        )
                      ) {
                        addProductElement(type as any);
                      }
                      if (
                        [
                          "facebookLink",
                          "instagramLink",
                          "linkedinLink",
                          "youtubeLink",
                          "pinterestLink",
                          "twitterLink",
                        ].includes(type)
                      ) {
                        addSocialElement(type as any);
                      }
                    }
                  }}
                >

                  {currentPage === 'teaser-page' ? (
                    <div className="absolute bottom-16 left-4 flex items-end justify-start h-full w-full pointer-events-none">
                      {renderTeaserPreview(viewMode === "mobile")}
                    </div>
                  ) : (
                    <div
                      className={(() => {
                        if (subCategory === "Full Screen Welcome Mat") {
                          return "p-6 flex flex-col justify-center items-center gap-4 overflow-y-auto";
                        }
                        const fp = (floatPosition || "").toLowerCase().trim();
                        if (fp === "top" || fp === "bottom") {
                          return `bg-black p-3 flex ${viewMode === "mobile" ? "flex-col gap-2" : "flex-row gap-4"} justify-center items-center overflow-hidden`;
                        }
                        if (fp === "left" || fp === "right") {
                          return "bg-black p-6 flex flex-col justify-start items-stretch";
                        }
                        // Corners or Center (Popup style)
                        return "bg-black p-6 flex flex-col justify-start items-center";
                      })()}
                      style={{
                        background: mainColor,
                        borderRadius: canvasBorderRadius,
                        zIndex: 10,
                        ...(() => {
                          if (subCategory === "Full Screen Welcome Mat") {
                            return {
                              position: "absolute" as const,
                              left: 0,
                              right: 0,
                              top: 0,
                              bottom: 0,
                              width: "100%",
                              height: "100%",
                              borderRadius: "0",
                              display: "flex" as const,
                              flexDirection: "column" as const,
                              justifyContent: "center" as const,
                              alignItems: "center" as const,
                              boxSizing: "border-box" as const
                            };
                          }

                          const fp = (floatPosition || "").toLowerCase().trim();
                          const isMobile = viewMode === "mobile";

                          // 1. Floating Bar style
                          if (fp === "top" || fp === "bottom") {
                            return {
                              position: "absolute" as const,
                              left: 0,
                              right: 0,
                              width: "100%",
                              borderRadius: "0",
                              ...(fp === "top" ? { top: 0 } : { bottom: 0 }),
                            };
                          }

                          // 2. Sidebar style
                          if (fp === "left" || fp === "right") {
                            if (isMobile) {
                              return {
                                position: "absolute" as const,
                                left: "12px",
                                right: "12px",
                                bottom: "12px",
                                width: "calc(100% - 24px)",
                                maxHeight: "80%",
                                borderRadius: "12px",
                                overflowY: "auto" as const,
                                boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
                              };
                            }
                            return getSidebarStyle(fp, canvasBorderRadius, "canvas");
                          }

                          // 3. Popup style (Corners or Center)
                          const hasSplit = getDisplayElements().some(el => el.splitPosition === "left");
                          const widthVal = hasSplit ? "650px" : "320px";

                          if (isMobile) {
                            const baseMobileStyle: React.CSSProperties = {
                              position: "absolute" as const,
                              width: "240px",
                              maxHeight: "80%",
                              borderRadius: "12px",
                              boxShadow: "0 10px 25px -5px rgba(0,0,0,0.15)",
                              overflowY: "auto" as const,
                            };
                            switch (fp) {
                              case "top-left":
                                return { ...baseMobileStyle, top: "12px", left: "12px", transform: "none" };
                              case "bottom-left":
                                return { ...baseMobileStyle, bottom: "12px", left: "12px", transform: "none" };
                              case "top-right":
                                return { ...baseMobileStyle, top: "12px", right: "12px", transform: "none" };
                              case "bottom-right":
                                return { ...baseMobileStyle, bottom: "12px", right: "12px", transform: "none" };
                              case "top":
                                return { ...baseMobileStyle, top: "12px", left: "50%", transform: "translateX(-50%)" };
                              case "bottom":
                                return { ...baseMobileStyle, bottom: "12px", left: "50%", transform: "translateX(-50%)" };
                              case "left":
                                return { ...baseMobileStyle, left: "12px", top: "50%", transform: "translateY(-50%)" };
                              case "right":
                                return { ...baseMobileStyle, right: "12px", top: "50%", transform: "translateY(-50%)" };
                              case "center":
                              default:
                                return { ...baseMobileStyle, left: "50%", top: "50%", transform: "translate(-50%, -50%)" };
                            }
                          }

                          // Desktop Popup style
                          const baseStyle: React.CSSProperties = {
                            position: "absolute",
                            width: widthVal,
                            maxHeight: "100%",
                            overflowY: "auto",
                            boxShadow: "0 10px 25px -5px rgba(0,0,0,0.15)",
                          };

                          switch (fp) {
                            case "left":
                              return {
                                ...baseStyle,
                                left: "0px",
                                top: "50%",
                                transform: "translateY(-50%)",
                              };
                            case "right":
                              return {
                                ...baseStyle,
                                right: "0px",
                                top: "50%",
                                transform: "translateY(-50%)",
                              };
                            case "top":
                              return {
                                ...baseStyle,
                                top: "0px",
                                left: "50%",
                                transform: "translateX(-50%)",
                              };
                            case "bottom":
                              return {
                                ...baseStyle,
                                bottom: "0px",
                                left: "50%",
                                transform: "translateX(-50%)",
                              };
                            case "top-left":
                              return { ...baseStyle, top: "0px", left: "0px", marginLeft: "24px", transform: "none" };
                            case "bottom-left":
                              return { ...baseStyle, bottom: "0px", left: "0px", marginLeft: "24px", transform: "none" };
                            case "top-right":
                              return { ...baseStyle, top: "0px", right: "0px", transform: "none" };
                            case "bottom-right":
                              return { ...baseStyle, bottom: "0px", right: "0px", transform: "none" };
                            case "center":
                            default:
                              return {
                                ...baseStyle,
                                left: "50%",
                                top: "50%",
                                transform: "translate(-50%, -50%)",
                              };
                          }
                        })(),
                      }}
                    >
                      {(() => {
                        const displayElements = getDisplayElements();
                        const splitElement = displayElements.find(
                          (el) => el.splitPosition === "left"
                        );

                        if (splitElement && viewMode === "desktop") {
                          const splitOriginalIdx = displayElements.findIndex(
                            (el) => el.id === splitElement.id
                          );
                          return (
                            <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: "24px", width: "100%" }}>
                              <div style={{ flex: "1", display: "flex", justifyContent: "center", minWidth: "0" }}>
                                <div
                                  key={splitElement.id}
                                  className={`draggable dropzone hover:bg-gray-100/10 cursor-move ${selectedId === splitElement.id ? "ring-2 ring-blue-500" : ""
                                    }`}
                                  data-id={splitElement.id}
                                  draggable
                                  style={{
                                    opacity: draggedIndex === splitOriginalIdx ? 0.5 : 1,
                                    width: "100%",
                                    marginBottom: "0px",
                                  }}
                                  onDragStart={() => setDraggedIndex(splitOriginalIdx)}
                                  onDragOver={(e) => e.preventDefault()}
                                  onDrop={() => {
                                    if (draggedIndex === null || draggedIndex === splitOriginalIdx)
                                      return;
                                    saveState();
                                    setElements((prev) => {
                                      const updated = [...prev];
                                      const [removed] = updated.splice(draggedIndex, 1);
                                      updated.splice(splitOriginalIdx, 0, removed);
                                      return updated;
                                    });
                                    setDraggedIndex(null);
                                  }}
                                  onDragEnd={() => setDraggedIndex(null)}
                                  onClick={(e) => handleElementClick(splitElement.id, e)}
                                >
                                  {renderElementContent(splitElement)}
                                </div>
                              </div>
                              <div style={{ flex: "1", display: "flex", flexDirection: "column", gap: "12px", minWidth: "0" }}>
                                {displayElements
                                  .filter((el) => el.id !== splitElement.id)
                                  .map((element) => {
                                    const originalIdx = displayElements.findIndex(
                                      (el) => el.id === element.id
                                    );
                                    return (
                                      <div
                                        key={element.id}
                                        className={`draggable dropzone hover:bg-gray-100/10 cursor-move ${selectedId === element.id ? "ring-2 ring-blue-500" : ""
                                          }`}
                                        data-id={element.id}
                                        draggable
                                        style={{
                                          opacity: draggedIndex === originalIdx ? 0.5 : 1,
                                          width: "100%",
                                          marginBottom: "0px",
                                        }}
                                        onDragStart={() => setDraggedIndex(originalIdx)}
                                        onDragOver={(e) => e.preventDefault()}
                                        onDrop={() => {
                                          if (draggedIndex === null || draggedIndex === originalIdx)
                                            return;
                                          saveState();
                                          setElements((prev) => {
                                            const updated = [...prev];
                                            const [removed] = updated.splice(draggedIndex, 1);
                                            updated.splice(originalIdx, 0, removed);
                                            return updated;
                                          });
                                          setDraggedIndex(null);
                                        }}
                                        onDragEnd={() => setDraggedIndex(null)}
                                        onClick={(e) => handleElementClick(element.id, e)}
                                      >
                                        {renderElementContent(element)}
                                      </div>
                                    );
                                  })}
                              </div>
                            </div>
                          );
                        }

                        // Normal render
                        return displayElements.map((element, idx) => (
                          <div
                            key={element.id}
                            className={`${isFloatingBar ? "mb-0" : "mb-3"
                              } draggable dropzone hover:bg-gray-100/10 cursor-move ${selectedId === element.id ? "ring-2 ring-blue-500" : ""
                              }`}
                            data-id={element.id}
                            draggable
                            style={{
                              opacity: draggedIndex === idx ? 0.5 : 1,
                            }}
                            onDragStart={() => setDraggedIndex(idx)}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={() => {
                              if (draggedIndex === null || draggedIndex === idx)
                                return;
                              saveState();
                              setElements((prev) => {
                                const updated = [...prev];
                                const [removed] = updated.splice(draggedIndex, 1);
                                updated.splice(idx, 0, removed);
                                return updated;
                              });
                              setDraggedIndex(null);
                            }}
                            onDragEnd={() => setDraggedIndex(null)}
                            onClick={(e) => handleElementClick(element.id, e)}
                          >
                            {renderElementContent(element)}
                          </div>
                        ));
                      })()}

                      {elements.filter((el) => el.type === "radio").length >
                        0 && (
                          <div
                            style={{
                              display: "flex",
                              flexDirection:
                                radioLayout === "row" ? "row" : "column",
                              gap: "8px",
                              justifyContent: "center",
                              alignItems: "center",
                              marginBottom: "16px",
                            }}
                          >
                            {elements
                              .filter((el) => el.type === "radio")
                              .map((element) => (
                                <div
                                  key={element.id}
                                  style={element.style}
                                  className={`draggable dropzone hover:bg-gray-100/10 cursor-move ${selectedId === element.id
                                    ? "ring-2 ring-blue-500"
                                    : ""
                                    }`}
                                  data-id={element.id}
                                  onClick={(e) => handleElementClick(element.id, e)}
                                >
                                  <input
                                    type="radio"
                                    id={element.id}
                                    name={element.name}
                                    checked={element.checked || false}
                                    onChange={() => {
                                      saveState();
                                      setElements((prev) =>
                                        prev.map((el) =>
                                          el.type === "radio" &&
                                            el.name === element.name
                                            ? {
                                              ...el,
                                              checked: el.id === element.id,
                                            }
                                            : el
                                        )
                                      );
                                      setSelectedId(element.id);
                                    }}
                                  // onClick={(e) => handleElementClick(element.id, e)}
                                  />
                                  <label
                                    htmlFor={element.id}
                                    style={{
                                      marginLeft: "8px",
                                      color: element.style.color,
                                      cursor: "pointer",
                                    }}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedId(element.id);
                                    }}
                                  >
                                    {element.label || element.content}
                                  </label>
                                </div>
                              ))}
                          </div>
                        )}

                      {elements.filter((el) => el.type === "checkbox").length >
                        0 && (
                          <div
                            style={{
                              display: "flex",
                              flexDirection:
                                checkboxLayout === "row" ? "row" : "column",
                              gap: "8px",
                              justifyContent: "center",
                              alignItems: "center",
                              marginBottom: "16px",
                            }}
                          >
                            {elements
                              .filter((el) => el.type === "checkbox")
                              .map((element) => (
                                <div
                                  key={element.id}
                                  style={element.style}
                                  className={`draggable dropzone hover:bg-gray-100/10 cursor-move ${selectedId === element.id
                                    ? "ring-2 ring-blue-500"
                                    : ""
                                    }`}
                                  data-id={element.id}
                                  onClick={(e) => handleElementClick(element.id, e)}
                                >
                                  <input
                                    type="checkbox"
                                    id={element.id}
                                    checked={!!element.checked}
                                    onChange={() => {
                                      saveState();
                                      setElements((prev) =>
                                        prev.map((el) =>
                                          el.id === element.id
                                            ? { ...el, checked: !el.checked }
                                            : el
                                        )
                                      );
                                    }}
                                    onClick={(e) =>
                                      handleElementClick(element.id, e)
                                    }
                                  />
                                  <label
                                    htmlFor={element.id}
                                    style={{
                                      marginLeft: "8px",
                                      color: element.style.color,
                                    }}
                                  >
                                    {element.label || element.content}
                                  </label>
                                </div>
                              ))}
                          </div>
                        )}

                      {elements.filter((el) => el.type === "social").length >
                        0 && (
                          <div
                            style={{
                              display: "flex",
                              flexDirection:
                                socialLayout === "row" ? "row" : "column",
                              gap: "8px",
                              justifyContent: "center",
                              alignItems: "center",
                              marginBottom: "16px",
                            }}
                          >
                            {elements
                              .filter((el) => el.type === "social")
                              .map((element) => (
                                <a
                                  key={element.id}
                                  href={element.content || "#"}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  style={{
                                    ...element.style,
                                    // display: 'inline-flex',
                                    alignItems: "center",
                                    justifyContent: "center",
                                    padding: "10px",
                                    borderRadius: "50%",
                                    backgroundColor:
                                      element.style.backgroundColor || "#f3f4f6",
                                    border: element.style.border || "none",
                                    marginBottom:
                                      socialLayout === "column" ? "8px" : "0",
                                    marginRight:
                                      socialLayout === "row" ? "8px" : "0",
                                  }}
                                  className={`draggable dropzone hover:bg-gray-100/10 cursor-move ${selectedId === element.id
                                    ? "ring-2 ring-blue-500"
                                    : ""
                                    }`}
                                  data-id={element.id}
                                  onClick={(e) => handleElementClick(element.id, e)}
                                >
                                  <span
                                    style={{
                                      display: "inline-flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      // color: element.style.color || '#222',
                                      // fontSize: element.style.fontSize || '20px',
                                    }}
                                  >
                                    {iconMap[element.platform]}
                                  </span>
                                </a>
                              ))}
                          </div>
                        )}
                      <div
                        className="p-1 text-xs text-gray-400 text-left pl-3 flex items-center gap-1"
                        style={
                          subCategory === "Full Screen Welcome Mat"
                            ? { position: "absolute", bottom: 0, left: 0, right: 0, zIndex: 20 }
                            : { marginTop: "auto", width: "100%" }
                        }
                      >
                        Made with <span className="text-red-500">❤️</span> by Mimz
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* ******************** Properties of Elements (Right Side) ******************** */}
              {rightOpen && !centerMaximized && (
                <div className="relative w-80 bg-white border-l border-gray-200 overflow-y-auto mt-2 px-6 py-4">
                  <button
                    onClick={() => setRightOpen(false)}
                    className="absolute top-2 left-2 text-gray-500 hover:text-black"
                  >
                    <ChevronRight size={20} />
                  </button>
                  <h2 className="text-lg font-semibold mb-4">
                    Element Properties
                  </h2>

                  {selectedElement ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium capitalize">
                          {selectedElement.type} Element
                        </span>
                        <div className="flex items-center space-x-1">
                          <button
                            className="p-1 text-gray-500 hover:text-gray-700"
                            onClick={() => moveElement(selectedId!, "up")}
                            title="Move Up"
                          >
                            <MoveUp size={16} />
                          </button>
                          <button
                            className="p-1 text-gray-500 hover:text-gray-700"
                            onClick={() => moveElement(selectedId!, "down")}
                            title="Move Down"
                          >
                            <MoveDown size={16} />
                          </button>
                        </div>
                      </div>

                      {(selectedElement.type === "heading" ||
                        selectedElement.type === "text" ||
                        selectedElement.type === "button" ||
                        selectedElement.type === "link" ||
                        selectedElement.type === "divider") && (
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Content
                            </label>
                            <input
                              type="text"
                              className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                              value={
                                "content" in selectedElement
                                  ? selectedElement.content
                                  : ""
                              }
                              onChange={(e) =>
                                updateElement(selectedId!, {
                                  content: e.target.value,
                                } as Partial<Element>)
                              }
                            />
                          </div>
                        )}

                      {(selectedElement.type === "input" ||
                        selectedElement.type === "textarea" ||
                        selectedElement.type === "productUrl" ||
                        selectedElement.type === "price" ||
                        selectedElement.type === "discount" ||
                        selectedElement.type === "gst") && (
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Placeholder
                            </label>
                            <input
                              type="text"
                              className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                              value={
                                "placeholder" in selectedElement
                                  ? selectedElement.placeholder
                                  : ""
                              }
                              onChange={(e) =>
                                updateElement(selectedId!, {
                                  placeholder: e.target.value,
                                } as Partial<Element>)
                              }
                            />
                          </div>
                        )}

                      {selectedElement.type === "productUrl" && (
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Content
                          </label>
                          <input
                            type="text"
                            className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                            placeholder=""
                            value={
                              "placeholder" in selectedElement
                                ? selectedElement.content
                                : ""
                            }
                            onChange={(e) =>
                              updateElement(selectedId!, {
                                content: e.target.value,
                              } as Partial<Element>)
                            }
                          />
                        </div>
                      )}

                      {selectedElement.type === "price" && (
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Content
                          </label>
                          <input
                            type="number"
                            className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                            placeholder={selectedElement.placeholder}
                            value={selectedElement.content}
                            // value={
                            //   "placeholder" in selectedElement
                            //     ? selectedElement.placeholder
                            //     : ""
                            // }
                            onChange={(e) =>
                              updateElement(selectedId!, {
                                content: e.target.value,
                              } as Partial<Element>)
                            }
                          />
                        </div>
                      )}

                      {selectedElement.type === "discount" && (
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Content
                          </label>
                          <input
                            type="number"
                            className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                            placeholder={selectedElement.placeholder}
                            value={selectedElement.content}
                            // value={
                            //   "placeholder" in selectedElement
                            //     ? selectedElement.content
                            //     : ""
                            // }
                            onChange={(e) =>
                              updateElement(selectedId!, {
                                content: e.target.value,
                              } as Partial<Element>)
                            }
                          />
                        </div>
                      )}

                      {selectedElement.type === "gst" && (
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Content
                          </label>
                          <input
                            type="number"
                            className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                            placeholder={selectedElement.placeholder}
                            value={selectedElement.content}
                            // value={
                            //   "placeholder" in selectedElement
                            //     ? selectedElement.content
                            //     : ""
                            // }
                            onChange={(e) =>
                              updateElement(selectedId!, {
                                content: e.target.value,
                              } as Partial<Element>)
                            }
                          />
                        </div>
                      )}

                      {selectedElement.type === "image" && (
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Image URL
                          </label>
                          <input
                            type="text"
                            className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                            value={
                              "src" in selectedElement
                                ? selectedElement.src
                                : ""
                            }
                            onChange={(e) =>
                              updateElement(selectedId!, {
                                src: e.target.value,
                              } as Partial<Element>)
                            }
                          />
                          {/* <label className="block text-sm font-medium mb-1 mt-2">
                            Upload Image
                          </label>
                          <input
                            type="file"
                            accept="image/*"
                            className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                            onChange={(e) => handleImageUpload(e, selectedId!)}
                          /> */}
                          <label className="block text-sm font-medium mb-1 mt-2">
                            Alt Text
                          </label>
                          <input
                            type="text"
                            className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                            value={
                              "alt" in selectedElement
                                ? selectedElement.alt
                                : ""
                            }
                            onChange={(e) =>
                              updateElement(selectedId!, {
                                alt: e.target.value,
                              } as Partial<Element>)
                            }
                          />

                          <label className="block text-sm font-medium mb-1">
                            Height
                          </label>
                          <input
                            type="range"
                            min="0"
                            max="50"
                            step="1"
                            value={parseInt(
                              selectedElement.style.height || "0"
                            )}
                            onChange={(e) =>
                              updateElement(selectedId!, {
                                style: {
                                  ...selectedElement.style,
                                  height: `${e.target.value}%`,
                                },
                              } as Partial<Element>)
                            }
                          />
                          <label className="block text-sm font-medium mb-1">
                            Width
                          </label>
                          <input
                            type="range"
                            min="0"
                            max="50"
                            step="1"
                            value={parseInt(selectedElement.style.width || "0")}
                            onChange={(e) =>
                              updateElement(selectedId!, {
                                style: {
                                  ...selectedElement.style,
                                  width: `${e.target.value}%`,
                                },
                              } as Partial<Element>)
                            }
                          />

                          <label className="block text-sm font-medium mb-1 mt-2">
                            Alignment
                          </label>
                          <select
                            className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                            value={
                              selectedElement.style.justifyContent ||
                              "flex-start"
                            }
                            onChange={(e) =>
                              updateElement(selectedId!, {
                                style: {
                                  ...selectedElement.style,
                                  justifyContent: e.target.value as
                                    | "flex-start"
                                    | "center"
                                    | "flex-end",
                                },
                              } as Partial<Element>)
                            }
                          >
                            <option value="flex-start">Left</option>
                            <option value="center">Center</option>
                            <option value="flex-end">Right</option>
                          </select>
                        </div>
                      )}

                      {selectedElement.type === "divider" && (
                        <>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Color
                            </label>
                            <input
                              type="color"
                              className="w-full h-10 border rounded p-1"
                              value={
                                selectedElement.style.border
                                  ? selectedElement.style.border.split(
                                    " "
                                  )[2] || "#000000"
                                  : "#000000"
                              }
                              onChange={(e) => {
                                saveState();
                                const borderParts = selectedElement.style.border
                                  ? selectedElement.style.border.split(" ")
                                  : ["2px", "solid", "#000000"];
                                updateElement(selectedId!, {
                                  style: {
                                    ...selectedElement.style,
                                    border: `2px solid ${e.target.value}`,
                                  },
                                } as Partial<Element>);
                              }}
                            />
                          </div>

                          {/* Thickness */}
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Thickness (px)
                            </label>
                            <input
                              type="number"
                              min={1}
                              max={10}
                              className="w-full p-2 border rounded"
                              value={
                                selectedElement.style.border
                                  ? parseInt(selectedElement.style.border)
                                  : 2
                              }
                              onChange={(e) => {
                                saveState();
                                const borderParts = selectedElement.style.border
                                  ? selectedElement.style.border.split(" ")
                                  : ["2px", "solid", "#000000"];
                                updateElement(selectedId!, {
                                  style: {
                                    ...selectedElement.style,
                                    border: `${e.target.value}px solid ${selectedElement.style.border
                                      ? selectedElement.style.border.split(
                                        " "
                                      )[2]
                                      : "#000000"
                                      }`,
                                  },
                                } as Partial<Element>);
                              }}
                            />
                          </div>

                          {/* Line Style */}
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Line Style
                            </label>
                            <select
                              className="w-full p-2 border rounded"
                              value={
                                selectedElement.style.border
                                  ? selectedElement.style.border.split(" ")[1]
                                  : "solid"
                              }
                              onChange={(e) => {
                                saveState();
                                const borderParts = selectedElement.style.border
                                  ? selectedElement.style.border.split(" ")
                                  : ["2px", "solid", "#000000"];
                                updateElement(selectedId!, {
                                  style: {
                                    ...selectedElement.style,
                                    border: `${borderParts[0]} ${e.target.value} ${borderParts[2]}`,
                                  },
                                } as Partial<Element>);
                              }}
                            >
                              <option value="solid">Solid</option>
                              <option value="dashed">Dashed</option>
                              <option value="dotted">Dotted</option>
                              <option value="double">Double</option>
                              <option value="groove">Groove</option>
                            </select>
                          </div>
                        </>
                      )}

                      {selectedElement.type === "video" && (
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Video Link
                          </label>
                          <input
                            type="text"
                            className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                            value={
                              "src" in selectedElement
                                ? selectedElement.src
                                : ""
                            }
                            onChange={(e) =>
                              updateElement(selectedId!, {
                                src: e.target.value,
                              } as Partial<Element>)
                            }
                            content="Paste Video URL"
                          />

                          <label className="block text-sm font-medium mb-1 mt-2">
                            Alt Text
                          </label>
                          <input
                            type="text"
                            className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                            value={
                              "alt" in selectedElement
                                ? selectedElement.alt
                                : ""
                            }
                            onChange={(e) =>
                              updateElement(selectedId!, {
                                alt: e.target.value,
                              } as Partial<Element>)
                            }
                            content="Video alt text"
                          />
                        </div>
                      )}

                      {selectedElement.type === "radio" && (
                        <>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Label
                            </label>
                            <input
                              type="text"
                              className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                              value={
                                "label" in selectedElement
                                  ? selectedElement.label ||
                                  selectedElement.content
                                  : ""
                              }
                              onChange={(e) =>
                                updateElement(selectedId!, {
                                  label: e.target.value,
                                } as Partial<Element>)
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Radio Layout
                            </label>
                            <div className="flex space-x-2">
                              <button
                                className={`px-2 py-2 rounded ${radioLayout === "row"
                                  ? "bg-blue-100"
                                  : "bg-gray-100"
                                  }`}
                                onClick={() => setRadioLayout("row")}
                              >
                                Row
                              </button>
                              <button
                                className={`px-2 py-2 rounded ${radioLayout === "column"
                                  ? "bg-blue-100"
                                  : "bg-gray-100"
                                  }`}
                                onClick={() => setRadioLayout("column")}
                              >
                                Column
                              </button>
                            </div>
                          </div>
                        </>
                      )}

                      {selectedElement.type === "checkbox" && (
                        <>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Label
                            </label>
                            <input
                              type="text"
                              className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                              value={
                                "label" in selectedElement
                                  ? selectedElement.label
                                  : selectedElement.content
                              }
                              onChange={(e) =>
                                updateElement(selectedId!, {
                                  label: e.target.value,
                                  content: e.target.value,
                                } as Partial<CheckboxElement>)
                              }
                            />
                            <div className="mt-2">
                              <label className="flex items-center">
                                <input
                                  type="checkbox"
                                  checked={
                                    "checked" in selectedElement
                                      ? selectedElement.checked
                                      : false
                                  }
                                  onChange={(e) =>
                                    updateElement(selectedId!, {
                                      checked: e.target.checked,
                                    } as Partial<CheckboxElement>)
                                  }
                                  className="mr-2"
                                />
                                <span className="text-sm font-medium">
                                  Checked by default
                                </span>
                              </label>
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Checkbox Layout
                            </label>
                            <div className="flex space-x-2">
                              <button
                                className={`px-2 py-2 rounded ${checkboxLayout === "row"
                                  ? "bg-blue-100"
                                  : "bg-gray-100"
                                  }`}
                                onClick={() => setCheckBoxLayout("row")}
                              >
                                Row
                              </button>
                              <button
                                className={`px-2 py-2 rounded ${checkboxLayout === "column"
                                  ? "bg-blue-100"
                                  : "bg-gray-100"
                                  }`}
                                onClick={() => setCheckBoxLayout("column")}
                              >
                                Column
                              </button>
                            </div>
                          </div>
                        </>
                      )}

                      {selectedElement.type === "textarea" && (
                        <div>
                          <label className="block text-sm font-medium mb-1 mt-2">
                            Content
                          </label>
                          <textarea
                            className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                            value={selectedElement.content || ""}
                            onChange={(e) =>
                              updateElement(selectedId!, {
                                content: e.target.value,
                              } as Partial<TextAreaElement>)
                            }
                            rows={4}
                          // content="Description"
                          />
                        </div>
                      )}

                      {selectedElement?.type === "social" && (
                        <>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Label
                            </label>
                            <input
                              type="text"
                              className="w-full p-2 border rounded"
                              value={selectedElement.label}
                              onChange={(e) =>
                                updateElement(selectedId!, {
                                  label: e.target.value,
                                } as Partial<SocialElement>)
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              URL
                            </label>
                            <input
                              type="text"
                              className="w-full p-2 border rounded"
                              value={selectedElement.content || ""}
                              onChange={(e) =>
                                updateElement(selectedId!, {
                                  content: e.target.value,
                                } as Partial<SocialElement>)
                              }
                              content=""
                            />
                            <div>
                              <label className="block text-sm font-medium mb-1">
                                Social Layout
                              </label>
                              <div className="flex space-x-2">
                                <button
                                  className={`px-2 py-2 rounded ${socialLayout === "row"
                                    ? "bg-blue-100"
                                    : "bg-gray-100"
                                    }`}
                                  onClick={() => setSocialLayout("row")}
                                >
                                  Row
                                </button>
                                <button
                                  className={`px-2 py-2 rounded ${socialLayout === "column"
                                    ? "bg-blue-100"
                                    : "bg-gray-100"
                                    }`}
                                  onClick={() => setSocialLayout("column")}
                                >
                                  Column
                                </button>
                              </div>
                            </div>
                          </div>
                        </>
                      )}

                      {selectedElement?.type === "spinwheel" && (
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Spin Wheel Options
                          </label>
                          {selectedElement.options.map((opt, idx) => (
                            <div key={idx} className="flex items-center mb-2">
                              <input
                                type="text"
                                className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                                value={opt}
                                onChange={(e) => {
                                  const newOptions = [
                                    ...selectedElement.options,
                                  ];
                                  newOptions[idx] = e.target.value;
                                  saveState();
                                  updateElement(selectedId!, {
                                    options: newOptions,
                                  } as Partial<SpinWheelElement>);
                                }}
                                content={`Option ${idx + 1}`}
                              />
                              <button
                                className="ml-2 px-2 py-1 bg-red-500 text-white rounded"
                                onClick={() => {
                                  saveState();
                                  const newOptions =
                                    selectedElement.options.filter(
                                      (_, i) => i !== idx
                                    );
                                  updateElement(selectedId!, {
                                    options: newOptions,
                                  } as Partial<SpinWheelElement>);
                                }}
                                disabled={selectedElement.options.length <= 4}
                                title="Remove Option"
                              >
                                Delete
                              </button>
                            </div>
                          ))}
                          <button
                            className="mt-2 px-3 py-1 bg-blue-500 text-white rounded"
                            onClick={() => {
                              saveState();
                              updateElement(selectedId!, {
                                options: [
                                  ...selectedElement.options,
                                  `Option ${selectedElement.options.length + 1
                                  }`,
                                ],
                              } as Partial<SpinWheelElement>);
                            }}
                            disabled={selectedElement.options.length >= 12}
                          >
                            Add Option
                          </button>
                        </div>
                      )}

                      {selectedElement?.type === "timer" && (
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Days
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={0}
                            className="w-full p-2 border rounded"
                            value={selectedElement.days || 0}
                            onChange={(e) => {
                              saveState();
                              updateElement(selectedId!, {
                                days: Number(e.target.value),
                              } as Partial<TimerElement>);
                            }}
                          />
                          <label className="block text-sm font-medium mb-1">
                            Hours
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={23}
                            className="w-full p-2 border rounded"
                            value={selectedElement.hours || 0}
                            onChange={(e) => {
                              saveState();
                              updateElement(selectedId!, {
                                hours: Number(e.target.value),
                              } as Partial<TimerElement>);
                            }}
                          />
                          <label className="block text-sm font-medium mb-1">
                            Minutes
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={59}
                            className="w-full p-2 border rounded"
                            value={selectedElement.minutes || 0}
                            onChange={(e) => {
                              saveState();
                              updateElement(selectedId!, {
                                minutes: Number(e.target.value),
                              } as Partial<TimerElement>);
                            }}
                          />
                          <label className="block text-sm font-medium mb-1">
                            Seconds
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={59}
                            className="w-full p-2 border rounded"
                            value={selectedElement.seconds || 0}
                            onChange={(e) => {
                              saveState();
                              updateElement(selectedId!, {
                                seconds: Number(e.target.value),
                              } as Partial<TimerElement>);
                            }}
                          />
                        </div>
                      )}

                      {/* ************ Default Properties ************ */}
                      <div className="flex items-center mt-2">
                        <input
                          type="radio"
                          checked={!!selectedElement.isLink}
                          onChange={(e) =>
                            updateElement(selectedId!, {
                              isLink: e.target.checked,
                            } as Partial<Element>)
                          }
                          id="make-link"
                          className="mr-2"
                        />
                        <label
                          htmlFor="make-link"
                          className="text-sm font-medium"
                        >
                          Make it as a Link
                        </label>
                      </div>

                      {selectedElement.isLink && (
                        <div className="mt-2">
                          <label className="block text-sm font-medium mb-1">
                            Add URL
                          </label>
                          <input
                            type="text"
                            className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                            value={selectedElement.url || ""}
                            onChange={(e) =>
                              updateElement(selectedId!, {
                                url: e.target.value,
                              } as Partial<Element>)
                            }
                            content="Enter URL"
                          />
                        </div>
                      )}

                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <button
                          type="button"
                          className={`w-full px-4 py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition duration-200 shadow-sm border ${selectedElement.splitPosition === "left"
                            ? "bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
                            : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                            }`}
                          onClick={() => {
                            saveState();
                            const currentIsLeft = selectedElement.splitPosition === "left";
                            setElements(
                              elements.map((el) => ({
                                ...el,
                                splitPosition: el.id === selectedId
                                  ? (currentIsLeft ? undefined : "left")
                                  : undefined, // Clear from all other elements
                              }))
                            );
                          }}
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2"
                            />
                          </svg>
                          {selectedElement.splitPosition === "left"
                            ? "Disable Side-by-Side"
                            : "Make Side-by-Side"}
                        </button>
                      </div>

                      {/* Reset and UNDO functinoality */}
                      <div className="flex space-x-2 mb-4">
                        <button
                          className="flex-1 px-3 py-2 bg-red-500 text-white rounded text-sm hover:bg-red-600 transition"
                          onClick={handleCross}
                        >
                          Reset
                        </button>
                        <button
                          className="flex-1 px-3 py-2 bg-gray-500 text-white rounded text-sm hover:bg-gray-600 transition"
                          onClick={() => {
                            if (history.length > 0) {
                              const prevElements = history[history.length - 1];
                              setElements(prevElements);
                              setHistory((prev) => prev.slice(0, -1));
                              setSelectedId(null);
                            }
                          }}
                        >
                          UNDO
                        </button>
                        {(user?.role === "admin" || user?.role === "template_manager") && (
                          <button
                            className="flex-1 px-3 py-2 bg-red-600 text-white rounded text-sm hover:bg-red-700 transition flex items-center justify-center"
                            onClick={() => deleteElement(selectedId!)}
                            title="Delete Element"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>

                      {/* Option for padding */}
                      <div className="mt-4">
                        <label className="block text-sm font-medium mb-1">
                          Padding (px)
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="50"
                          className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                          value={parseInt(selectedElement.style.padding || "0")}
                          onChange={(e) =>
                            updateElement(selectedId!, {
                              style: {
                                ...selectedElement.style,
                                padding: `${e.target.value}px`,
                              },
                            } as Partial<Element>)
                          }
                        />
                      </div>

                      {/* Border and radius for all elements */}
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Border Radius (%)
                        </label>
                        <div className="flex items-center space-x-2">
                          <input
                            type="range"
                            min="0"
                            max="50"
                            step="1"
                            value={parseInt(
                              selectedElement.style.borderRadius || "0"
                            )}
                            onChange={(e) =>
                              updateElement(selectedId!, {
                                style: {
                                  ...selectedElement.style,
                                  borderRadius: `${e.target.value}%`,
                                },
                              } as Partial<Element>)
                            }
                            className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                            style={{
                              background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${parseInt(
                                selectedElement.style.borderRadius || "0"
                              )}%, #e5e7eb ${parseInt(
                                selectedElement.style.borderRadius || "0"
                              )}%, #e5e7eb 100%)`,
                            }}
                          />
                          <span className="text-sm font-medium w-12 text-center">
                            {selectedElement.style.borderRadius || "0px"}
                          </span>
                        </div>
                      </div>

                      {/* Option for Text Color */}
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Text Color
                        </label>
                        <input
                          type="color"
                          className="w-full h-10 border rounded p-1"
                          value={selectedElement.style.color || "#000000"}
                          onChange={(e) =>
                            updateElement(selectedId!, {
                              style: {
                                ...selectedElement.style,
                                color: e.target.value,
                              },
                            } as Partial<Element>)
                          }
                        />
                      </div>

                      {/* Option for font size */}
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Font Size
                        </label>
                        <select
                          className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                          value={selectedElement.style.fontSize || "16px"}
                          onChange={(e) =>
                            updateElement(selectedId!, {
                              style: {
                                ...selectedElement.style,
                                fontSize: e.target.value,
                              },
                            } as Partial<Element>)
                          }
                        >
                          {fontSizeOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Option for font family */}
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Font Family
                        </label>
                        <select
                          className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                          value={selectedElement.style.fontFamily || "Arial"}
                          onChange={(e) =>
                            updateElement(selectedId!, {
                              style: {
                                ...selectedElement.style,
                                fontFamily: e.target.value,
                              },
                            } as Partial<Element>)
                          }
                        >
                          {fontFamilyOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Option for font weight */}
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Font Weight
                        </label>
                        <select
                          className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                          value={selectedElement.style.fontWeight || "normal"}
                          onChange={(e) =>
                            updateElement(selectedId!, {
                              style: {
                                ...selectedElement.style,
                                fontWeight: e.target.value,
                              },
                            } as Partial<Element>)
                          }
                        >
                          {fontWeightOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      {(selectedElement.type === "button" ||
                        selectedElement.type === "input") && (
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Background Color
                            </label>
                            <input
                              type="color"
                              className="w-full h-10 border rounded p-1"
                              value={
                                selectedElement.style.backgroundColor || "#ffffff"
                              }
                              onChange={(e) =>
                                updateElement(selectedId!, {
                                  style: {
                                    ...selectedElement.style,
                                    backgroundColor: e.target.value,
                                  },
                                } as Partial<Element>)
                              }
                            />
                          </div>
                        )}

                      {selectedElement.type === "button" && (
                        <>
                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Button Size
                            </label>
                            <select
                              className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                              value={selectedElement.style.padding || "12px 24px"}
                              onChange={(e) =>
                                updateElement(selectedId!, {
                                  style: {
                                    ...selectedElement.style,
                                    padding: e.target.value,
                                  },
                                } as Partial<Element>)
                              }
                            >
                              <option value="4px 12px">Small</option>
                              <option value="8px 16px">Medium</option>
                              <option value="12px 24px">Default</option>
                              <option value="16px 32px">Large</option>
                              <option value="20px 40px">Extra Large</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Button Width
                            </label>
                            <select
                              className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                              value={selectedElement.style.width || "100%"}
                              onChange={(e) =>
                                updateElement(selectedId!, {
                                  style: {
                                    ...selectedElement.style,
                                    width: e.target.value,
                                  },
                                } as Partial<Element>)
                              }
                            >
                              <option value="auto">Auto (fit content)</option>
                              <option value="50%">50% Width</option>
                              <option value="75%">75% Width</option>
                              <option value="100%">Full Width</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-sm font-medium mb-1">
                              Button Corner Radius
                            </label>
                            <select
                              className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                              value={selectedElement.style.borderRadius || "25px"}
                              onChange={(e) =>
                                updateElement(selectedId!, {
                                  style: {
                                    ...selectedElement.style,
                                    borderRadius: e.target.value,
                                  },
                                } as Partial<Element>)
                              }
                            >
                              <option value="0px">Square</option>
                              <option value="4px">Slightly Rounded</option>
                              <option value="8px">Rounded</option>
                              <option value="12px">More Rounded</option>
                              <option value="25px">Pill Shape</option>
                            </select>
                          </div>
                        </>
                      )}

                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Text Align
                        </label>
                        <select
                          className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                          value={selectedElement.style.textAlign || "left"}
                          onChange={(e) =>
                            updateElement(selectedId!, {
                              style: {
                                ...selectedElement.style,
                                textAlign: e.target.value,
                              },
                            } as Partial<Element>)
                          }
                        >
                          <option value="left">Left</option>
                          <option value="center">Center</option>
                          <option value="right">Right</option>
                        </select>
                      </div>
                    </div>
                  ) : (
                    <div className="text-gray-500 italic">
                      Click on any element in the preview to edit its properties
                    </div>
                  )}
                </div>
              )}

              {!rightOpen && !centerMaximized && (
                <button
                  onClick={() => setRightOpen(true)}
                  className="w-5 bg-gray-100 hover:bg-gray-300 text-gray-500"
                >
                  <ChevronLeft size={20} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* *************** Review Template *************** */}
      {showDraftConfirmation && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          style={{ zIndex: "99999" }}
        >
          <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl mx-4 max-h-[90vh] flex flex-col overflow-hidden">
            <div className="p-4 border-b border-gray-200">
              <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-1">
                Review Your Template
              </h2>
              <p className="text-gray-600 text-sm md:text-base">
                Please review your template before saving as draft. You can
                continue editing or create the template now.
              </p>
            </div>

            <div className="p-4 md:p-6 flex-1 overflow-y-auto">
              <div className="flex flex-col lg:flex-row gap-6">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold mb-4 text-gray-900">
                    Template Preview
                  </h3>
                  <div className="bg-gray-100 rounded-lg p-4 flex items-center justify-center h-[350px]">
                    <div
                      className="relative rounded-lg border overflow-hidden bg-gray-100 shadow-inner w-full h-full"
                      style={{
                        backgroundImage: `url('https://urlpt-assets.s3.ap-south-1.amazonaws.com/logo/wireframe_new.png')`,
                        backgroundRepeat: 'no-repeat',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        position: 'relative'
                      }}
                    >
                      <div
                        style={{
                          width: '250%',
                          height: '250%',
                          transform: 'scale(0.4)',
                          transformOrigin: 'top left',
                          position: 'absolute',
                          top: 0,
                          left: 0,
                        }}
                      >
                        <div
                          className={
                            isFloatingBar
                              ? "p-3 flex flex-row justify-center items-center gap-4 overflow-hidden shadow-lg"
                              : isSideBar
                                ? "p-6 flex flex-col justify-start items-stretch shadow-lg border border-black/10 overflow-y-auto"
                                : "p-4 flex flex-col shadow-lg border border-black/10 overflow-y-auto"
                          }
                          style={
                            (() => {
                              const pos = (floatPosition || 'bottom-right').toLowerCase().trim();
                              if (subCategory === 'Full Screen Welcome Mat') {
                                return {
                                  background: mainColor,
                                  position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, width: '100%', height: '100%',
                                  display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center'
                                };
                              }
                              if (pos === 'left' || pos === 'right') {
                                return {
                                  background: mainColor,
                                  position: 'absolute', left: pos === 'left' ? 0 : 'auto', right: pos === 'right' ? 0 : 'auto', top: 0, bottom: 0,
                                  width: '260px', height: '100%', borderRadius: 0
                                };
                              }
                              if (pos === 'top' || pos === 'bottom') {
                                return {
                                  background: mainColor,
                                  position: 'absolute', left: 0, right: 0, top: pos === 'top' ? 0 : 'auto', bottom: pos === 'bottom' ? 0 : 'auto',
                                  width: '100%'
                                };
                              }
                              const baseStyle: React.CSSProperties = {
                                background: mainColor, position: 'absolute', width: '360px', maxHeight: '100%', borderRadius: canvasBorderRadius, boxShadow: '0 10px 25px -5px rgba(0,0,0,0.15)', boxSizing: 'border-box'
                              };
                              switch (pos) {
                                case 'left': return { ...baseStyle, left: '0px', top: '50%', transform: 'translateY(-50%)' };
                                case 'right': return { ...baseStyle, right: '0px', top: '50%', transform: 'translateY(-50%)' };
                                case 'top': return { ...baseStyle, top: '0px', left: '50%', transform: 'translateX(-50%)' };
                                case 'bottom': return { ...baseStyle, bottom: '0px', left: '50%', transform: 'translateX(-50%)' };
                                case 'top-left': return { ...baseStyle, top: '0px', left: '0px' };
                                case 'bottom-left': return { ...baseStyle, bottom: '0px', left: '0px' };
                                case 'top-right': return { ...baseStyle, top: '0px', right: '0px' };
                                case 'bottom-right': return { ...baseStyle, bottom: '0px', right: '0px' };
                                case 'center': default: return { ...baseStyle, left: '50%', top: '50%', transform: 'translate(-50%, -50%)' };
                              }
                            })()
                          }
                        >
                          {getDisplayElements().map((element) => (
                            <div
                              key={element.id}
                              className={isFloatingBar ? "mb-0" : "mb-3"}
                            >
                              {element.type === "timer" && (
                                <TimerCountdown
                                  days={element.days}
                                  hours={element.hours}
                                  minutes={element.minutes}
                                  seconds={element.seconds}
                                  style={element.style}
                                  isRunning={
                                    selectedId === element.id ? timerRunning : true
                                  }
                                  resetKey={
                                    selectedId === element.id ? timerResetKey : 0
                                  }
                                  preview
                                />
                              )}

                              {element.type === "timer" &&
                                selectedId === element.id && (
                                  <div className="flex justify-center mt-2 gap-2">
                                    {!timerRunning && (
                                      <button
                                        style={{
                                          padding: "8px 24px",
                                          borderRadius: "8px",
                                          background: "#22c55e",
                                          color: "#fff",
                                          border: "none",
                                          cursor: "pointer",
                                          fontSize: "16px",
                                        }}
                                        onClick={() => {
                                          setTimerResetKey((prev) => prev + 1);
                                          setTimerRunning(true);
                                        }}
                                      >
                                        Reset
                                      </button>
                                    )}
                                    {timerRunning && (
                                      <button
                                        style={{
                                          padding: "8px 24px",
                                          borderRadius: "8px",
                                          background: "#ef4444",
                                          color: "#fff",
                                          border: "none",
                                          cursor: "pointer",
                                          fontSize: "16px",
                                        }}
                                        onClick={() => setTimerRunning(false)}
                                      >
                                        Stop
                                      </button>
                                    )}
                                    {!timerRunning && (
                                      <button
                                        style={{
                                          padding: "8px 24px",
                                          borderRadius: "8px",
                                          background: "#3b82f6",
                                          color: "#fff",
                                          border: "none",
                                          cursor: "pointer",
                                          fontSize: "16px",
                                        }}
                                        onClick={() => setTimerRunning(true)}
                                      >
                                        Continue
                                      </button>
                                    )}
                                  </div>
                                )}

                              {element.type === "spinwheel" && (
                                <SpinWheel
                                  options={element.options}
                                  style={element.style}
                                />
                              )}

                              {element.type === "heading" && (
                                <div style={{ width: isFloatingBar ? "auto" : "100%" }}>
                                  <h2
                                    style={{
                                      ...element.style,
                                      width: isFloatingBar ? "auto" : "100%",
                                      display: isFloatingBar ? "inline-block" : "block",
                                      marginBottom: isFloatingBar ? "0px" : element.style.marginBottom,
                                    }}
                                  >
                                    {element.content}
                                  </h2>
                                </div>
                              )}

                              {element.type === "text" && (
                                <div style={{ width: isFloatingBar ? "auto" : "100%" }}>
                                  <p
                                    style={{
                                      ...element.style,
                                      width: isFloatingBar ? "auto" : "100%",
                                      display: isFloatingBar ? "inline-block" : "block",
                                      marginBottom: isFloatingBar ? "0px" : element.style.marginBottom,
                                    }}
                                  >
                                    {element.content}
                                  </p>
                                </div>
                              )}

                              {element.type === "image" && (
                                <div
                                  style={{
                                    display: "flex",
                                    justifyContent:
                                      element.style.justifyContent || "flex-start",
                                    width: "100%",
                                  }}
                                >
                                  <img
                                    src={element.src}
                                    alt={element.alt}
                                    style={{
                                      ...element.style,
                                      width: element.style.width || "100%",
                                      height: element.style.height || "auto",
                                    }}
                                    onError={(e) =>
                                      (e.currentTarget.style.display = "none")
                                    }
                                  />
                                </div>
                              )}

                              {element.type === "input" && (
                                <input
                                  type="text"
                                  placeholder={element.placeholder}
                                  style={element.style}
                                  className="outline-none"
                                  readOnly
                                />
                              )}

                              {element.type === "button" && (
                                <button
                                  style={{
                                    ...element.style,
                                    width: isFloatingBar ? "auto" : element.style.width || "100%",
                                    marginBottom: isFloatingBar ? "0px" : element.style.marginBottom,
                                  }}
                                >
                                  {element.content}
                                </button>
                              )}

                              {element.type === "link" && (
                                <a
                                  href="#"
                                  style={{
                                    ...element.style,
                                    width: isFloatingBar ? "auto" : "100%",
                                    display: isFloatingBar ? "inline-block" : "block",
                                    marginBottom: isFloatingBar ? "0px" : element.style.marginBottom,
                                  }}
                                  onClick={(e) => e.preventDefault()}
                                >
                                  {element.content}
                                </a>
                              )}

                              {element.type === "divider" && (
                                <hr style={element.style} />
                              )}

                              {element.type === "video" && (
                                <>
                                  {element.src &&
                                    (element.src.includes("youtube.com") ||
                                      element.src.includes("youtu.be") ||
                                      element.src.includes("vimeo.com") ||
                                      element.src.includes("dailymotion.com") ||
                                      element.src.includes("dai.ly")) ? (
                                    <iframe
                                      width="100%"
                                      height="250"
                                      src={getEmbedUrl(element.src)}
                                      title={element.alt || "Embedded video"}
                                      frameBorder="0"
                                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                      allowFullScreen
                                      style={element.style}
                                    />
                                  ) : (
                                    <video
                                      src={element.src}
                                      style={element.style}
                                      controls
                                      width="100%"
                                    />
                                  )}
                                </>
                              )}

                              {element.type === "textarea" && (
                                <textarea
                                  style={element.style}
                                  value={element.content || element.value || ""}
                                  placeholder={element.placeholder}
                                  readOnly
                                />
                              )}

                              {element.type === "productUrl" && (
                                <div>
                                  {(element as any).label && (
                                    <label
                                      style={{
                                        display: "block",
                                        color: element.style.color || "#fff",
                                        fontSize: "14px",
                                        marginBottom: "4px",
                                        fontWeight: "bold",
                                        textAlign: "left",
                                      }}
                                    >
                                      {(element as any).label}
                                    </label>
                                  )}
                                  <input
                                    type={(element as any).inputType || "text"}
                                    style={element.style}
                                    className="outline-none"
                                    value={element.content}
                                    readOnly
                                  />
                                </div>
                              )}

                              {element.type === "price" && (
                                <div>
                                  {(element as any).label && (
                                    <label
                                      style={{
                                        display: "block",
                                        color: "#fff",
                                        fontSize: "14px",
                                        marginBottom: "4px",
                                        fontWeight: "bold",
                                        textAlign: "left",
                                      }}
                                    >
                                      {(element as any).label}
                                    </label>
                                  )}
                                  <input
                                    type={(element as any).inputType || "number"}
                                    style={element.style}
                                    className="outline-none"
                                    value={element.content}
                                    readOnly
                                  />
                                </div>
                              )}

                              {element.type === "discount" && (
                                <div>
                                  {(element as any).label && (
                                    <label
                                      style={{
                                        display: "block",
                                        color: "#fff",
                                        fontSize: "14px",
                                        marginBottom: "4px",
                                        fontWeight: "bold",
                                        textAlign: "left",
                                      }}
                                    >
                                      {(element as any).label}
                                    </label>
                                  )}
                                  <input
                                    type={(element as any).inputType || "number"}
                                    style={element.style}
                                    className="outline-none"
                                    value={element.content}
                                    readOnly
                                  />
                                </div>
                              )}

                              {element.type === "gst" && (
                                <div>
                                  {(element as any).label && (
                                    <label
                                      style={{
                                        display: "block",
                                        color: "#fff",
                                        fontSize: "14px",
                                        marginBottom: "4px",
                                        fontWeight: "bold",
                                        textAlign: "left",
                                      }}
                                    >
                                      {(element as any).label}
                                    </label>
                                  )}
                                  <input
                                    type={(element as any).inputType || "number"}
                                    style={element.style}
                                    className="outline-none"
                                    value={element.content}
                                    readOnly
                                  />
                                </div>
                              )}
                            </div>
                          ))}

                          {elements.filter((el) => el.type === "radio").length >
                            0 && (
                              <div
                                style={{
                                  display: "flex",
                                  flexDirection:
                                    radioLayout === "row" ? "row" : "column",
                                  gap: "8px",
                                  justifyContent: "center",
                                  alignItems: "center",
                                  marginBottom: "16px",
                                }}
                              >
                                {elements
                                  .filter((el) => el.type === "radio")
                                  .map((element) => (
                                    <div key={element.id} style={element.style}>
                                      <input
                                        type="radio"
                                        checked={!!element.checked}
                                        readOnly
                                        style={{
                                          ...element.style,
                                          marginRight: "8px",
                                          width: "auto",
                                          cursor: "default",
                                        }}
                                      />
                                      <label
                                        style={{
                                          ...element.style,
                                          marginLeft: "8px",
                                          color: element.style.color,
                                        }}
                                      >
                                        {element.label || element.content}
                                      </label>
                                    </div>
                                  ))}
                              </div>
                            )}

                          {elements.filter((el) => el.type === "checkbox").length >
                            0 && (
                              <div
                                style={{
                                  display: "flex",
                                  flexDirection:
                                    checkboxLayout === "row" ? "row" : "column",
                                  gap: "8px",
                                  justifyContent: "center",
                                  alignItems: "center",
                                  marginBottom: "16px",
                                }}
                              >
                                {elements
                                  .filter((el) => el.type === "checkbox")
                                  .map((element) => (
                                    <div key={element.id} style={element.style}>
                                      <input
                                        type="checkbox"
                                        checked={!!element.checked}
                                        readOnly
                                        style={{
                                          ...element.style,
                                          marginRight: "8px",
                                          width: "auto",
                                          cursor: "default",
                                        }}
                                      />
                                      <label
                                        style={{
                                          marginLeft: "8px",
                                          color: element.style.color,
                                        }}
                                      >
                                        {element.label || element.content}
                                      </label>
                                    </div>
                                  ))}
                              </div>
                            )}

                          {elements.filter((el) => el.type === "social").length >
                            0 && (
                              <div
                                style={{
                                  display: "flex",
                                  flexDirection:
                                    socialLayout === "row" ? "row" : "column",
                                  gap: "8px",
                                  justifyContent: "center",
                                  alignItems: "center",
                                  marginBottom: "16px",
                                }}
                              >
                                {elements
                                  .filter((el) => el.type == "social")
                                  .map((element) => (
                                    <a
                                      key={element.id}
                                      href={element.content || "#"}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      style={{
                                        ...element.style,
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        padding: element.style.padding || "8px",
                                        borderRadius:
                                          element.style.borderRadius || "8px",
                                        backgroundColor:
                                          element.style.backgroundColor || "#f3f4f6",
                                        border: element.style.border || "none",
                                        marginBottom:
                                          socialLayout === "column" ? "8px" : "0",
                                        marginRight:
                                          socialLayout === "row" ? "8px" : "0",
                                      }}
                                    // onClick={e => e.preventDefault()}
                                    >
                                      <span
                                        style={{
                                          display: "inline-flex",
                                          alignItems: "center",
                                          ...element.style,
                                          color: element.style.color || "#222",
                                          fontSize: element.style.fontSize || "20px",
                                        }}
                                      >
                                        {iconMap[element.platform]}
                                      </span>
                                    </a>
                                  ))}
                              </div>
                            )}
                          <div
                            className={`p-1 text-[8px] text-gray-400 text-left pl-2 flex items-center gap-1 ${isFloatingBar ? 'w-auto' : ''}`}
                            style={
                              subCategory === "Full Screen Welcome Mat"
                                ? { position: "absolute", bottom: "4px", left: "8px", zIndex: 20 }
                                : isFloatingBar
                                ? { marginTop: 0 }
                                : { marginTop: "auto" }
                            }
                          >
                            Made with <span className="text-red-500">❤️</span> by Mimz
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:w-80 w-full">
                  <h3 className="text-lg font-semibold mb-4 text-gray-900">
                    Template Details
                  </h3>

                  <div className="space-y-3 text-sm">
                    <div>
                      <label className="block font-medium text-gray-700">
                        Template Name
                      </label>
                      <p className="bg-gray-50 p-2 rounded text-gray-900">
                        {templateName || "Untitled Template"}
                      </p>
                    </div>
                    <div>
                      <label className="block font-medium text-gray-700">
                        Category
                      </label>
                      <p className="bg-gray-50 p-2 rounded text-gray-900">
                        {category || "No category selected"}
                      </p>
                    </div>
                    <div>
                      <label className="block font-medium text-gray-700">
                        Sub Category
                      </label>
                      <p className="bg-gray-50 p-2 rounded text-gray-900">
                        {subCategory || "No sub-category selected"}
                      </p>
                    </div>
                    <div>
                      <label className="block font-medium text-gray-700">
                        Goals
                      </label>
                      <p className="bg-gray-50 p-2 rounded text-gray-900">
                        {selectedGoals.length > 0
                          ? selectedGoals.map((g: any) => g.label).join(", ")
                          : "No goals selected"}
                      </p>
                    </div>
                    <div>
                      <label className="block font-medium text-gray-700">
                        Industries
                      </label>
                      <p className="bg-gray-50 p-2 rounded text-gray-900">
                        {selectedIndustries.length > 0
                          ? selectedIndustries
                            .map((i: any) => i.label)
                            .join(", ")
                          : "No industries selected"}
                      </p>
                    </div>
                    <div>
                      <label className="block font-medium text-gray-700">
                        Elements
                      </label>
                      <p className="bg-gray-50 p-2 rounded text-gray-900">
                        {elements.length} elements
                      </p>
                    </div>
                    {description && (
                      <div>
                        <label className="block font-medium text-gray-700">
                          Description
                        </label>
                        <p className="bg-gray-50 p-2 rounded text-gray-900">
                          {description}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={handleKeepEditing}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                Keep Editing
              </button>
              <button
                onClick={handleConfirmDraft}
                className="px-6 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-md transition-colors"
              >
                Create Template
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TemplateBuilder;
