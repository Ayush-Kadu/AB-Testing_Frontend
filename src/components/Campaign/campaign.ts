export interface CampaignComponent {
  id: string;
  type: 'heading' | 'subheading' | 'text' | 'image' | 'button' | 'link' | 'divider' | 'video' | 'input' | 'textarea' | 'price' | 'discount' | 'gst' | 'productUrl' | 'social' | 'feedback' | 'spinwheel' | 'timer' | 'checkboxGroup' | 'radioGroup';
  // Common properties
  content?: string;
  label?: string; // For buttons, links, social, feedback, groups
  placeholder?: string; // For inputs, textareas, price, discount, gst, productUrl
  src?: string; // For image, video
  alt?: string; // For image
  style?: Record<string, any>; // Generic style object

  // Specific to timer
  days?: number;
  hours?: number;
  minutes?: number;
  seconds?: number;
  duration?: number; // Total seconds

  // Specific to spinwheel, checkboxGroup, radioGroup
  options?: { value: string; label: string; color?: string; probability?: number }[];

  // Specific to checkboxGroup/radioGroup (from user request)
  name?: string; // HTML name attribute for the group
  layout?: 'row' | 'column' | 'columns-2' | 'columns-3'; // Layout of options

  // Specific to feedback (nested elements)
  elements?: CampaignComponent[];
}