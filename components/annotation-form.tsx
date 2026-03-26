"use client";

import { useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  ImageLabel,
  Step1AVisibility,
  GasStationOverride,
  ObstructionType,
  Step1BRouting,
  EvidenceType,
  AnnotatorConfidence,
  MultipleBusiness,
  SubcategoryG58Type,
  validateImageLabel
} from "@/lib/types";
import { cn } from "@/lib/utils";

interface AnnotationFormProps {
  label: ImageLabel;
  onUpdate: (updates: Partial<ImageLabel>) => void;
}

const step1aOptions: { value: Step1AVisibility; label: string; description: string }[] = [
  { value: "STOREFRONT_VISIBLE", label: "Storefront Visible", description: "Clear view of the storefront" },
  { value: "OBSTRUCTED_VIEW", label: "Obstructed View", description: "Partially blocked or unclear" },
  { value: "NOT_A_STOREFRONT", label: "Not a Storefront", description: "No storefront in image" },
];

const obstructionOptions: { value: ObstructionType; label: string }[] = [
  { value: "VEHICLE", label: "Vehicle" },
  { value: "TREE_POLE", label: "Tree/Pole" },
  { value: "CROPPING_OUT_OF_FRAME", label: "Cropping/Out of Frame" },
  { value: "GLARE_REFLECTION", label: "Glare/Reflection" },
  { value: "DARKNESS", label: "Darkness" },
  { value: "BLUR", label: "Blur" },
  { value: "WEATHER", label: "Weather" },
  { value: "LOW_RESOLUTION", label: "Low Resolution" },
  { value: "CROWD", label: "Crowd" },
  { value: "OTHER", label: "Other" },
];

const step1bOptions: { value: Step1BRouting; label: string; hasSubcategory?: boolean }[] = [
  { value: "G52_BUILDING_HARDWARE_GARDEN_MOBILEHOME", label: "52 - Building Materials, Hardware, Garden Supply, & Mobile Home Dealers" },
  { value: "G53_DEPARTMENT_GENERAL_MERCHANDISE", label: "53 - Department Stores and General Merchandise Stores" },
  { value: "G54_FOOD_STORES", label: "54 - Food Stores", hasSubcategory: true },
  { value: "G55_AUTO_DEALERS", label: "55 - Automotive Dealers", hasSubcategory: true },
  { value: "G56_APPAREL_ACCESSORY", label: "56 - Apparel & Accessory Stores", hasSubcategory: true },
  { value: "G57_FURNITURE_FURNISHINGS_EQUIPMENT", label: "57 - Home Furniture, Furnishings, & Equipment Stores", hasSubcategory: true },
  { value: "G58_EATING_DRINKING", label: "58 - Eating & Drinking", hasSubcategory: true },
  { value: "G59_MISCELLANEOUS_RETAIL", label: "59 - Miscellaneous Retail", hasSubcategory: true },
  { value: "G70_LODGING", label: "70 - Hotels, Rooming Houses, Camps, and Other Lodging Places" },
  { value: "G72_PERSONAL_SERVICES", label: "72 - Personal Services", hasSubcategory: true },
  { value: "G75_AUTO_REPAIR_RENTAL_WASH_PARKING", label: "75 - Automotive Repair, Car Rental, Car Wash, and Parking" },
  { value: "G76_MISCELLANEOUS_REPAIR", label: "76 - Miscellaneous Repair Services" },
  { value: "G78_MOTION_PICTURES", label: "78 - Motion Pictures" },
  { value: "G79_AMUSEMENT_RECREATION", label: "79 - Amusement and Recreation Services", hasSubcategory: true },
  { value: "G84_MUSEUMS_GALLERIES_GARDENS", label: "84 - Museums, Art Galleries, and Botanical/Zoological Gardens" },
  { value: "G86_MEMBERSHIP_ORGANIZATIONS", label: "86 - Membership Organizations" },
  { value: "UNCERTAIN_INSUFFICIENT_EVIDENCE", label: "Uncertain / Insufficient Evidence" },
  { value: "OTHER_OUTSIDE_SCHEMA", label: "Other - Outside Schema" },
];

// Subcategory options for each main category
const subcategoryOptions: Record<string, { value: string; label: string; hasOtherInput?: boolean }[]> = {
  G54_FOOD_STORES: [
    { value: "MEAT_FISH_MARKET", label: "Meat or fish market" },
    { value: "FRUIT_VEGETABLE_MARKET", label: "Fruit or vegetable market" },
    { value: "BAKERY", label: "Bakery" },
    { value: "CONVENIENCE_STORE", label: "Convenience store" },
    { value: "GROCERY_STORE", label: "Grocery store" },
    { value: "HEALTH_VITAMIN_STORE", label: "Health or vitamin store" },
    { value: "OTHER_FOOD_STORE", label: "Other food store" },
  ],
  G55_AUTO_DEALERS: [
    { value: "USED_VEHICLES_ONLY", label: "Motor vehicle dealers with used vehicles only" },
    { value: "NEW_AND_USED_VEHICLES", label: "Motor vehicle dealers (new and used vehicles)" },
    { value: "OTHER_DEALERS_AUTO_PARTS", label: "Other dealers or auto parts" },
  ],
  G56_APPAREL_ACCESSORY: [
    { value: "SHOE_STORES", label: "Shoe stores" },
    { value: "CLOTHING_ACCESSORY_STORES", label: "Clothing or accessory stores" },
  ],
  G57_FURNITURE_FURNISHINGS_EQUIPMENT: [
    { value: "FURNITURE_STORES", label: "Furniture stores" },
    { value: "FURNISHING_STORES", label: "Furnishing stores (floor, curtain, upholstery, other)" },
    { value: "ELECTRONICS_APPLIANCES", label: "Electronics and appliances (household appliances, TV, electronics, computer/software)" },
    { value: "MUSIC_RELATED_STORES", label: "Music related stores (instruments, records, others)" },
  ],
  G59_MISCELLANEOUS_RETAIL: [
    { value: "DRUG_STORES", label: "Drug Stores and Proprietary Stores" },
    { value: "LIQUOR_STORES", label: "Liquor Stores" },
    { value: "USED_MERCHANDISE", label: "Used Merchandise Stores" },
    { value: "SPORTING_GOODS_BICYCLE", label: "Sporting Goods Stores and Bicycle Shops" },
    { value: "BOOK_STORES", label: "Book Stores" },
    { value: "JEWELRY_STORES", label: "Jewelry Stores" },
    { value: "FLORISTS", label: "Florists" },
    { value: "OPTICAL_GOODS", label: "Optical Goods Stores" },
    { value: "TOBACCO_STORES", label: "Tobacco Stores and Stands" },
    { value: "GIFT_HOBBY_TOY_SOUVENIR", label: "Gift, hobby, toy, souvenir, game, stationary" },
    { value: "OTHER_STOREFRONT_RETAIL", label: "Other storefront retail (Camera, Luggage, Sewing, News)" },
    { value: "OTHER_G59", label: "Other", hasOtherInput: true },
  ],
  G72_PERSONAL_SERVICES: [
    { value: "LAUNDRY_DRYCLEANING", label: "Laundry, drycleaning, other cleaning services" },
    { value: "HAIRDRESSERS_BARBER_BEAUTY", label: "Hairdressers, barber shop, beauty salon" },
    { value: "OTHER_PERSONAL_SERVICES", label: "Other personal services (funeral, shoe repair, other)" },
  ],
  G79_AMUSEMENT_RECREATION: [
    { value: "FITNESS_GYMS", label: "Physical fitness facilities, gyms" },
    { value: "OTHER_AMUSEMENT_RECREATION", label: "All other amusement and recreation (dance studios, theaters, bowling, golf, etc.)" },
  ],
};

// G58 has a special two-level subcategory structure
const g58TypeOptions: { value: SubcategoryG58Type; label: string }[] = [
  { value: "EATING", label: "Eating" },
  { value: "DRINKING", label: "Drinking" },
];

const g58EatingOptions: { value: string; label: string; hasOtherInput?: boolean }[] = [
  { value: "COFFEE_SHOP", label: "Coffee shop" },
  { value: "PIZZA", label: "Pizza" },
  { value: "FAST_FOOD", label: "Fast food restaurant" },
  { value: "DINER_FAMILY", label: "Diner, family restaurant" },
  { value: "AMERICAN_STEAK_BBQ", label: "American, steak, barbeque restaurant" },
  { value: "CHINESE", label: "Chinese restaurant" },
  { value: "KOREAN_JAPANESE_SUSHI", label: "Korean, Japanese, Sushi restaurant" },
  { value: "GREEK", label: "Greek restaurant" },
  { value: "ITALIAN", label: "Italian restaurant" },
  { value: "FRENCH", label: "French restaurant" },
  { value: "INDIAN_PAKISTANI", label: "Indian, Pakistani restaurant" },
  { value: "THAI_VIETNAMESE", label: "Thai, Vietnamese restaurant" },
  { value: "MEXICAN_LATIN", label: "Mexican, Latin American restaurant" },
  { value: "LEBANESE_MIDDLE_EASTERN", label: "Lebanese, Middle Eastern restaurant" },
  { value: "ICE_CREAM_SHOP", label: "Ice cream shop" },
  { value: "OTHER_EATING", label: "Other", hasOtherInput: true },
];

const g58DrinkingOptions: { value: string; label: string; hasOtherInput?: boolean }[] = [
  { value: "BAR", label: "Bar" },
  { value: "BREWERY", label: "Brewery" },
  { value: "WINE_BAR", label: "Wine bar" },
  { value: "NIGHTCLUB", label: "Nightclub" },
  { value: "OTHER_DRINKING", label: "Other", hasOtherInput: true },
];

const evidenceOptions: { value: EvidenceType; label: string }[] = [
  { value: "READABLE_TEXT", label: "Readable Text" },
  { value: "LOGO_BRAND", label: "Logo/Brand" },
  { value: "DISTINCTIVE_OBJECTS_LAYOUT", label: "Distinctive Objects/Layout" },
];

const confidenceOptions: { value: AnnotatorConfidence; label: string; color: string }[] = [
  { value: "HIGH", label: "High", color: "bg-green-500" },
  { value: "MEDIUM", label: "Medium", color: "bg-yellow-500" },
  { value: "LOW", label: "Low", color: "bg-red-500" },
];

export function AnnotationForm({ label, onUpdate }: AnnotationFormProps) {
  const validation = validateImageLabel(label);

  // Determine which sections to show based on logic
  const showGasStationOverride = label.step_1a_visibility === "NOT_A_STOREFRONT";
  const showObstructionType = label.step_1a_visibility === "OBSTRUCTED_VIEW";
  const showStep1B = 
    label.step_1a_visibility === "STOREFRONT_VISIBLE" ||
    label.step_1a_visibility === "OBSTRUCTED_VIEW" ||
    (label.step_1a_visibility === "NOT_A_STOREFRONT" && label.gas_station_override === "YES");
  const showOutsideSchemaGuess = label.step_1b_routing === "OTHER_OUTSIDE_SCHEMA";

  const handleEvidenceToggle = useCallback((value: EvidenceType) => {
    const current = label.evidence_type;
    const updated = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value];
    onUpdate({ evidence_type: updated });
  }, [label.evidence_type, onUpdate]);

  return (
    <div className="space-y-4">
      {/* Validation Status */}
      <div className="flex items-center gap-2">
        <Badge variant={validation.isValid ? "default" : "destructive"} className={cn(
          validation.isValid ? "bg-green-600" : "bg-amber-600"
        )}>
          {validation.isValid ? "Complete" : "Incomplete"}
        </Badge>
        {!validation.isValid && (
          <span className="text-sm text-muted-foreground">{validation.message}</span>
        )}
      </div>

      {/* Category 1: Step 1A Visibility */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-xs">1</span>
            Step 1A: Visibility Gate
            {!label.step_1a_visibility && <Badge variant="outline" className="text-amber-600 border-amber-600">Required</Badge>}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={label.step_1a_visibility || ""}
            onValueChange={(value) => {
              const updates: Partial<ImageLabel> = { step_1a_visibility: value as Step1AVisibility };
              // Reset dependent fields when changing
              if (value !== "NOT_A_STOREFRONT") {
                updates.gas_station_override = null;
              }
              if (value !== "OBSTRUCTED_VIEW") {
                updates.obstruction_type = "NONE";
              }
              if (value === "OBSTRUCTED_VIEW") {
                updates.obstruction_type = null;
              }
              onUpdate(updates);
            }}
            className="grid grid-cols-1 gap-2"
          >
            {step1aOptions.map((option) => (
              <div
                key={option.value}
                className={cn(
                  "flex items-center space-x-3 rounded-lg border p-3 cursor-pointer transition-colors",
                  label.step_1a_visibility === option.value
                    ? "border-primary bg-primary/5"
                    : "border-border hover:bg-muted/50"
                )}
                onClick={() => {
                  const updates: Partial<ImageLabel> = { step_1a_visibility: option.value };
                  if (option.value !== "NOT_A_STOREFRONT") {
                    updates.gas_station_override = null;
                  }
                  if (option.value !== "OBSTRUCTED_VIEW") {
                    updates.obstruction_type = "NONE";
                  }
                  if (option.value === "OBSTRUCTED_VIEW") {
                    updates.obstruction_type = null;
                  }
                  onUpdate(updates);
                }}
              >
                <RadioGroupItem value={option.value!} id={option.value!} />
                <div className="flex-1">
                  <Label htmlFor={option.value!} className="font-medium cursor-pointer">
                    {option.label}
                  </Label>
                  <p className="text-xs text-muted-foreground">{option.description}</p>
                </div>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Category 2: Gas Station Override */}
      {showGasStationOverride && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-xs">2</span>
              Is it a Gas Station?
              {!label.gas_station_override && <Badge variant="outline" className="text-amber-600 border-amber-600">Required</Badge>}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={label.gas_station_override || ""}
              onValueChange={(value) => onUpdate({ gas_station_override: value as GasStationOverride })}
              className="flex gap-4"
            >
              {(["YES", "NO"] as GasStationOverride[]).map((option) => (
                <div
                  key={option}
                  className={cn(
                    "flex items-center space-x-2 rounded-lg border px-4 py-2 cursor-pointer transition-colors",
                    label.gas_station_override === option
                      ? "border-primary bg-primary/5"
                      : "border-border hover:bg-muted/50"
                  )}
                  onClick={() => onUpdate({ gas_station_override: option })}
                >
                  <RadioGroupItem value={option!} id={`gas-${option}`} />
                  <Label htmlFor={`gas-${option}`} className="cursor-pointer">{option}</Label>
                </div>
              ))}
            </RadioGroup>
          </CardContent>
        </Card>
      )}

      {/* Category 3: Obstruction Type */}
      {showObstructionType && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-xs">3</span>
              Obstruction Type
              {!label.obstruction_type && <Badge variant="outline" className="text-amber-600 border-amber-600">Required</Badge>}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              {obstructionOptions.map((option) => (
                <div
                  key={option.value}
                  className={cn(
                    "flex items-start gap-2 rounded-lg border px-3 py-2 cursor-pointer transition-colors text-sm min-w-0",
                    label.obstruction_type === option.value
                      ? "border-primary bg-primary/5"
                      : "border-border hover:bg-muted/50"
                  )}
                  onClick={() => onUpdate({ obstruction_type: option.value })}
                >
                  <div className={cn(
                    "w-3 h-3 rounded-full border-2 shrink-0 mt-0.5",
                    label.obstruction_type === option.value
                      ? "border-primary bg-primary"
                      : "border-muted-foreground"
                  )} />
                  <span className="break-words">{option.label}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Category 4: Step 1B Routing */}
      {showStep1B && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-xs">4</span>
              Step 1B: Business Category
              {!label.step_1b_routing && <Badge variant="outline" className="text-amber-600 border-amber-600">Required</Badge>}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={label.step_1b_routing || ""}
              onValueChange={(value) => {
                const updates: Partial<ImageLabel> = { 
                  step_1b_routing: value as Step1BRouting,
                  subcategory: null,
                  subcategory_g58_type: null,
                  subcategory_other_description: "",
                };
                if (value !== "OTHER_OUTSIDE_SCHEMA") {
                  updates.outside_schema_guess = "";
                }
                onUpdate(updates);
              }}
              className="grid grid-cols-1 gap-2"
            >
              {step1bOptions.map((option) => (
                <div
                  key={option.value}
                  className={cn(
                    "flex items-center space-x-3 rounded-lg border px-3 py-2 cursor-pointer transition-colors text-sm",
                    label.step_1b_routing === option.value
                      ? "border-primary bg-primary/5"
                      : "border-border hover:bg-muted/50"
                  )}
                  onClick={() => {
                    const updates: Partial<ImageLabel> = { 
                      step_1b_routing: option.value,
                      subcategory: null,
                      subcategory_g58_type: null,
                      subcategory_other_description: "",
                    };
                    if (option.value !== "OTHER_OUTSIDE_SCHEMA") {
                      updates.outside_schema_guess = "";
                    }
                    onUpdate(updates);
                  }}
                >
                  <RadioGroupItem value={option.value!} id={option.value!} />
                  <Label htmlFor={option.value!} className="flex-1 cursor-pointer">{option.label}</Label>
                </div>
              ))}
            </RadioGroup>
          </CardContent>
        </Card>
      )}

      {/* Subcategory Selection - for categories with subcategories (except G58) */}
      {showStep1B && label.step_1b_routing && label.step_1b_routing !== "G58_EATING_DRINKING" && subcategoryOptions[label.step_1b_routing] && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-xs">4b</span>
              Subcategory
              {!label.subcategory && <Badge variant="outline" className="text-amber-600 border-amber-600">Required</Badge>}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 gap-2">
              {subcategoryOptions[label.step_1b_routing].map((option) => (
                <div
                  key={option.value}
                  className={cn(
                    "flex items-center space-x-3 rounded-lg border px-3 py-2 cursor-pointer transition-colors text-sm",
                    label.subcategory === option.value
                      ? "border-primary bg-primary/5"
                      : "border-border hover:bg-muted/50"
                  )}
                  onClick={() => onUpdate({ 
                    subcategory: option.value,
                    subcategory_other_description: option.hasOtherInput ? label.subcategory_other_description : ""
                  })}
                >
                  <div className={cn(
                    "w-3 h-3 rounded-full border-2 shrink-0",
                    label.subcategory === option.value
                      ? "border-primary bg-primary"
                      : "border-muted-foreground"
                  )} />
                  <span>{option.label}</span>
                </div>
              ))}
            </div>
            {/* Other description input */}
            {label.subcategory && subcategoryOptions[label.step_1b_routing].find(o => o.value === label.subcategory)?.hasOtherInput && (
              <Input
                placeholder="Type description..."
                value={label.subcategory_other_description}
                onChange={(e) => onUpdate({ subcategory_other_description: e.target.value })}
                className="mt-2"
              />
            )}
          </CardContent>
        </Card>
      )}

      {/* G58 Eating & Drinking - Special two-level subcategory */}
      {showStep1B && label.step_1b_routing === "G58_EATING_DRINKING" && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-xs">4b</span>
              Eating or Drinking?
              {!label.subcategory_g58_type && <Badge variant="outline" className="text-amber-600 border-amber-600">Required</Badge>}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              {g58TypeOptions.map((option) => (
                <div
                  key={option.value}
                  className={cn(
                    "flex items-center space-x-2 rounded-lg border px-4 py-2 cursor-pointer transition-colors",
                    label.subcategory_g58_type === option.value
                      ? "border-primary bg-primary/5"
                      : "border-border hover:bg-muted/50"
                  )}
                  onClick={() => onUpdate({ 
                    subcategory_g58_type: option.value,
                    subcategory: null,
                    subcategory_other_description: ""
                  })}
                >
                  <div className={cn(
                    "w-3 h-3 rounded-full border-2 shrink-0",
                    label.subcategory_g58_type === option.value
                      ? "border-primary bg-primary"
                      : "border-muted-foreground"
                  )} />
                  <span className="text-sm font-medium">{option.label}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* G58 Eating Subcategories */}
      {showStep1B && label.step_1b_routing === "G58_EATING_DRINKING" && label.subcategory_g58_type === "EATING" && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-xs">4c</span>
              Eating Establishment Type
              {!label.subcategory && <Badge variant="outline" className="text-amber-600 border-amber-600">Required</Badge>}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto">
              {g58EatingOptions.map((option) => (
                <div
                  key={option.value}
                  className={cn(
                    "flex items-center space-x-3 rounded-lg border px-3 py-2 cursor-pointer transition-colors text-sm",
                    label.subcategory === option.value
                      ? "border-primary bg-primary/5"
                      : "border-border hover:bg-muted/50"
                  )}
                  onClick={() => onUpdate({ 
                    subcategory: option.value,
                    subcategory_other_description: option.hasOtherInput ? label.subcategory_other_description : ""
                  })}
                >
                  <div className={cn(
                    "w-3 h-3 rounded-full border-2 shrink-0",
                    label.subcategory === option.value
                      ? "border-primary bg-primary"
                      : "border-muted-foreground"
                  )} />
                  <span>{option.label}</span>
                </div>
              ))}
            </div>
            {label.subcategory === "OTHER_EATING" && (
              <Input
                placeholder="Type description..."
                value={label.subcategory_other_description}
                onChange={(e) => onUpdate({ subcategory_other_description: e.target.value })}
              />
            )}
          </CardContent>
        </Card>
      )}

      {/* G58 Drinking Subcategories */}
      {showStep1B && label.step_1b_routing === "G58_EATING_DRINKING" && label.subcategory_g58_type === "DRINKING" && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-xs">4c</span>
              Drinking Establishment Type
              {!label.subcategory && <Badge variant="outline" className="text-amber-600 border-amber-600">Required</Badge>}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 gap-2">
              {g58DrinkingOptions.map((option) => (
                <div
                  key={option.value}
                  className={cn(
                    "flex items-center space-x-3 rounded-lg border px-3 py-2 cursor-pointer transition-colors text-sm",
                    label.subcategory === option.value
                      ? "border-primary bg-primary/5"
                      : "border-border hover:bg-muted/50"
                  )}
                  onClick={() => onUpdate({ 
                    subcategory: option.value,
                    subcategory_other_description: option.hasOtherInput ? label.subcategory_other_description : ""
                  })}
                >
                  <div className={cn(
                    "w-3 h-3 rounded-full border-2 shrink-0",
                    label.subcategory === option.value
                      ? "border-primary bg-primary"
                      : "border-muted-foreground"
                  )} />
                  <span>{option.label}</span>
                </div>
              ))}
            </div>
            {label.subcategory === "OTHER_DRINKING" && (
              <Input
                placeholder="Type description..."
                value={label.subcategory_other_description}
                onChange={(e) => onUpdate({ subcategory_other_description: e.target.value })}
              />
            )}
          </CardContent>
        </Card>
      )}

      {/* Outside Schema Guess */}
      {showOutsideSchemaGuess && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              Outside Schema Guess
              {!label.outside_schema_guess.trim() && <Badge variant="outline" className="text-amber-600 border-amber-600">Required</Badge>}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Input
              placeholder="e.g., bank, salon, gym..."
              value={label.outside_schema_guess}
              onChange={(e) => onUpdate({ outside_schema_guess: e.target.value })}
            />
          </CardContent>
        </Card>
      )}

      {/* Category 5: Evidence Type (Multi-select) */}
      {showStep1B && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-xs">5</span>
              Evidence Type
              <span className="text-xs text-muted-foreground">(Select all that apply)</span>
              {label.evidence_type.length === 0 && <Badge variant="outline" className="text-amber-600 border-amber-600">Required</Badge>}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {evidenceOptions.map((option) => (
                <div
                  key={option.value}
                  className={cn(
                    "flex items-center space-x-2 rounded-lg border px-3 py-2 cursor-pointer transition-colors",
                    label.evidence_type.includes(option.value)
                      ? "border-primary bg-primary/5"
                      : "border-border hover:bg-muted/50"
                  )}
                  onClick={() => handleEvidenceToggle(option.value)}
                >
                  <Checkbox
                    checked={label.evidence_type.includes(option.value)}
                    onCheckedChange={() => handleEvidenceToggle(option.value)}
                  />
                  <span className="text-sm">{option.label}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Category 7: Annotator Confidence */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-xs">6</span>
            Annotator Confidence
            {!label.annotator_confidence && <Badge variant="outline" className="text-amber-600 border-amber-600">Required</Badge>}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            {confidenceOptions.map((option) => (
              <div
                key={option.value}
                className={cn(
                  "flex items-center space-x-2 rounded-lg border px-4 py-2 cursor-pointer transition-colors",
                  label.annotator_confidence === option.value
                    ? "border-primary bg-primary/5"
                    : "border-border hover:bg-muted/50"
                )}
                onClick={() => onUpdate({ annotator_confidence: option.value })}
              >
                <div className={cn("w-3 h-3 rounded-full", option.color)} />
                <span className="text-sm font-medium">{option.label}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Category 8: Multiple Businesses Visible */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-xs">7</span>
            Multiple Businesses Visible?
            {!label.multiple_businesses_visible && <Badge variant="outline" className="text-amber-600 border-amber-600">Required</Badge>}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={label.multiple_businesses_visible || ""}
            onValueChange={(value) => onUpdate({ multiple_businesses_visible: value as MultipleBusiness })}
            className="flex gap-4"
          >
            {(["YES", "NO"] as MultipleBusiness[]).map((option) => (
              <div
                key={option}
                className={cn(
                  "flex items-center space-x-2 rounded-lg border px-4 py-2 cursor-pointer transition-colors",
                  label.multiple_businesses_visible === option
                    ? "border-primary bg-primary/5"
                    : "border-border hover:bg-muted/50"
                )}
                onClick={() => onUpdate({ multiple_businesses_visible: option })}
              >
                <RadioGroupItem value={option!} id={`multi-${option}`} />
                <Label htmlFor={`multi-${option}`} className="cursor-pointer">{option}</Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Category 6: Notes */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <span className="bg-muted text-muted-foreground w-6 h-6 rounded-full flex items-center justify-center text-xs">+</span>
            Notes
            <span className="text-xs text-muted-foreground">(Optional)</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Additional comments or observations..."
            value={label.notes}
            onChange={(e) => onUpdate({ notes: e.target.value })}
            rows={2}
          />
        </CardContent>
      </Card>
    </div>
  );
}
