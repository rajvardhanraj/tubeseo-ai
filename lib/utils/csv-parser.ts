import Papa from "papaparse";
import { channelProfileSchema, type ChannelProfileInput } from "@/lib/validations/channel-profile";

interface CSVRow {
  profileName?: string;
  niche?: string;
  description?: string;
  keywords?: string;
  youtube?: string;
  appLink?: string;
  instagram?: string;
  facebook?: string;
  telegram?: string;
}

export function parseChannelProfileCSV(csvText: string): ChannelProfileInput {
  const result = Papa.parse<CSVRow>(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim().toLowerCase().replace(/\s+/g, ""),
  });

  if (result.errors.length > 0) {
    throw new Error(`CSV parsing error: ${result.errors[0].message}`);
  }

  if (result.data.length === 0) {
    throw new Error("CSV file is empty or has no data rows");
  }

  const row = result.data[0];

  const splitField = (value: string | undefined): string[] =>
    value
      ? value
          .split(";")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

  const raw = {
    profileName: row.profilename || row.profileName || "",
    niche: row.niche || "",
    description: row.description || "",
    keywords: splitField(row.keywords),
    socialLinks: {
      youtube: row.youtube || "",
      appLink: row.applink || row.appLink || "",
      instagram: splitField(row.instagram),
      facebook: splitField(row.facebook),
      telegram: splitField(row.telegram),
    },
  };

  return channelProfileSchema.parse(raw);
}
