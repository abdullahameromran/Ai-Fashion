
import React from 'react';
import { 
    CityIcon, BeachIcon, ForestIcon, StudioIcon, RooftopIcon, DesertIcon, CafeIcon,
    ElegantIcon, StreetwearIcon, VintageIcon, MinimalistIcon, FuturisticIcon, BohemianIcon,
    GoldenHourIcon, NightTimeIcon, NeonLightsIcon, DaylightIcon, MoodyIcon, SoftLightIcon
} from './icons';

interface Category {
  name: string;
  icon: React.FC<{ className?: string }>;
}

const CATEGORIES: Record<string, Category[]> = {
  "Location": [
    { name: 'City Street', icon: CityIcon },
    { name: 'Beach', icon: BeachIcon },
    { name: 'Forest', icon: ForestIcon },
    { name: 'Studio Loft', icon: StudioIcon },
    { name: 'Rooftop Bar', icon: RooftopIcon },
    { name: 'Desert Dunes', icon: DesertIcon },
    { name: 'Cafe Interior', icon: CafeIcon },
  ],
  "Style / Theme": [
    { name: 'Elegant', icon: ElegantIcon },
    { name: 'Streetwear', icon: StreetwearIcon },
    { name: 'Vintage', icon: VintageIcon },
    { name: 'Minimalist', icon: MinimalistIcon },
    { name: 'Futuristic', icon: FuturisticIcon },
    { name: 'Bohemian', icon: BohemianIcon },
  ],
  "Lighting": [
    { name: 'Golden Hour', icon: GoldenHourIcon },
    { name: 'Night Time', icon: NightTimeIcon },
    { name: 'Neon Lights', icon: NeonLightsIcon },
    { name: 'Bright Daylight', icon: DaylightIcon },
    { name: 'Moody Shadows', icon: MoodyIcon },
    { name: 'Soft Studio Light', icon: SoftLightIcon },
  ],
};

interface CategoryPickerProps {
  selectedCategories: string[];
  onSelectionChange: (categories: string[]) => void;
}

const CategoryPicker: React.FC<CategoryPickerProps> = ({ selectedCategories, onSelectionChange }) => {
  const handleToggle = (categoryName: string) => {
    const newSelection = selectedCategories.includes(categoryName)
      ? selectedCategories.filter(c => c !== categoryName)
      : [...selectedCategories, categoryName];
    onSelectionChange(newSelection);
  };

  return (
    <div className="w-full space-y-6">
      {Object.entries(CATEGORIES).map(([groupName, categories]) => (
        <div key={groupName}>
          <h3 className="text-lg font-semibold text-gray-300 mb-3">{groupName}</h3>
          <div className="flex flex-wrap gap-3">
            {categories.map((category) => {
              const isSelected = selectedCategories.includes(category.name);
              const Icon = category.icon;
              return (
                <button
                  key={category.name}
                  onClick={() => handleToggle(category.name)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-full border-2 transition-all duration-200 ${
                    isSelected 
                      ? 'bg-indigo-500 border-indigo-500 text-white' 
                      : 'bg-gray-700 border-gray-600 hover:border-gray-500 text-gray-300'
                  }`}
                  aria-pressed={isSelected}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-sm font-medium">{category.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default CategoryPicker;
