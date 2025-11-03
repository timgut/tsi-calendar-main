"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface SelectProps {
  options: { label: string; value: string }[];
  value?: string | string[];
  onChange?: (value: string | string[] | null) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  isMulti?: boolean;
}

export function Select({
  options,
  value,
  onChange,
  placeholder = "Select option",
  className,
  disabled = false,
  isMulti = false,
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedValues, setSelectedValues] = useState<string[]>(
    Array.isArray(value) ? value : value ? [value] : []
  );
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOptions = options.filter((opt) =>
    selectedValues.includes(opt.value)
  );

  useEffect(() => {
    const newValues = Array.isArray(value) ? value : value ? [value] : [];
    setSelectedValues(newValues);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (optionValue: string) => {
    if (isMulti) {
      const newValues = selectedValues.includes(optionValue)
        ? selectedValues.filter((v) => v !== optionValue)
        : [...selectedValues, optionValue];

      setSelectedValues(newValues);
      onChange?.(newValues.length ? newValues : null);
      setIsOpen(true);
    } else {
      setSelectedValues([optionValue]);
      onChange?.(optionValue);
      setIsOpen(false);
    }
  };

  const handleSelectAll = () => {
    if (isMulti) {
      // If all options are already selected, deselect all
      const allOptionValues = options.map((opt) => opt.value);
      const areAllSelected = allOptionValues.every((val) =>
        selectedValues.includes(val)
      );

      if (areAllSelected) {
        setSelectedValues([]);
        onChange?.(null);
      } else {
        setSelectedValues(allOptionValues);
        onChange?.(allOptionValues);
      }
    }
  };

  const areAllSelected =
    options.length > 0 &&
    options.every((opt) => selectedValues.includes(opt.value));

  return (
    <div
      ref={dropdownRef}
      className={cn("relative w-full min-w-[200px]", className)}
    >
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={cn(
          "w-full px-4 py-2 text-left rounded-md",
          "flex items-center justify-between",
          "bg-white border border-gray-200",
          "hover:border-gray-300 transition-colors duration-200",
          "focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300",
          disabled && "opacity-50 cursor-not-allowed bg-gray-50",
          isOpen && "ring-2 ring-blue-100 border-blue-300"
        )}
        disabled={disabled}
      >
        <span
          className={cn(
            "block truncate",
            !selectedValues.length && "text-gray-400"
          )}
        >
          {selectedOptions.length
            ? selectedOptions.map((opt) => opt.label).join(", ")
            : placeholder}
        </span>
        <ChevronDown
          size={16}
          className={cn(
            "flex-shrink-0 p-1 text-black bg-accent rounded-full transition-transform duration-200",
            isOpen && "transform rotate-180"
          )}
        />
      </button>

      {isOpen && (
        <div
          className={cn(
            "absolute z-10 w-full mt-1",
            "bg-white rounded-md border border-gray-200",
            "shadow-lg max-h-60 overflow-auto",
            "animate-in fade-in-0 zoom-in-95"
          )}
        >
          {isMulti && options.length > 0 && (
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleSelectAll();
              }}
              className={cn(
                "w-full px-4 py-2 text-left text-primary",
                "hover:bg-gray-50 border-b border-gray-100",
                "transition-colors duration-200",
                "focus:outline-none focus:bg-gray-50",
                "flex items-center gap-2 font-medium"
              )}
            >
              <CheckCircle
                size={16}
                className={areAllSelected ? "text-primary" : "text-gray-400"}
              />
              <span>{areAllSelected ? "Deselect All" : "Select All"}</span>
            </button>
          )}

          {options.map((option) => (
            <button
              key={option.value}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleSelect(option.value);
              }}
              className={cn(
                "w-full px-4 py-2 text-left text-gray-700",
                "hover:bg-gray-50",
                "transition-colors duration-200",
                "focus:outline-none focus:bg-gray-50",
                "flex items-center gap-2",
                selectedValues.includes(option.value) && [
                  "bg-blue-50",
                  "text-blue-700",
                  "hover:bg-blue-50",
                ]
              )}
            >
              <div
                className={cn(
                  "flex-shrink-0 w-4 h-4 border rounded",
                  "flex items-center justify-center",
                  selectedValues.includes(option.value)
                    ? "border-primary bg-primary"
                    : "border-gray-300"
                )}
              >
                {selectedValues.includes(option.value) && (
                  <Check className="w-3 h-3 text-white" />
                )}
              </div>
              <span className="truncate">{option.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
