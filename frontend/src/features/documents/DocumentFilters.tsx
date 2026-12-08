import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface DocumentFiltersValue {
  q: string;
  status: string;
  sort: string;
}

interface DocumentFiltersProps {
  value: DocumentFiltersValue;
  onChange: (next: DocumentFiltersValue) => void;
}

const STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "READY", label: "Ready" },
  { value: "PROCESSING", label: "Processing" },
  { value: "FAILED", label: "Failed" },
  { value: "ARCHIVED", label: "Archived" },
] as const;

const SORT_OPTIONS = [
  { value: "createdAt,desc", label: "Newest" },
  { value: "createdAt,asc", label: "Oldest" },
  { value: "name,asc", label: "Name A-Z" },
] as const;

export default function DocumentFilters({
  value,
  onChange,
}: DocumentFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Input
        type="search"
        placeholder="Search documents..."
        aria-label="Search documents"
        value={value.q}
        onChange={(event) => onChange({ ...value, q: event.target.value })}
        className="w-full sm:max-w-xs"
      />
      <Select
        items={STATUS_OPTIONS}
        value={value.status}
        onValueChange={(status) => {
          if (status !== null) {
            onChange({ ...value, status });
          }
        }}
      >
        <SelectTrigger aria-label="Status" className="w-40">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {STATUS_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        items={SORT_OPTIONS}
        value={value.sort}
        onValueChange={(sort) => {
          if (sort !== null) {
            onChange({ ...value, sort });
          }
        }}
      >
        <SelectTrigger aria-label="Sort by" className="w-40">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {SORT_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
