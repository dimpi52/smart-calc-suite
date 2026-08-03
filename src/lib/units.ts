/** Engineering unit conversion tables. Each unit is expressed as a factor to a base unit. */

export interface UnitDef {
  id: string;
  label: string;
  factor: number; // value_in_base = value * factor
}

export interface Category {
  id: string;
  label: string;
  units: UnitDef[];
}

const u = (id: string, label: string, factor: number): UnitDef => ({ id, label, factor });

export const CATEGORIES: Category[] = [
  {
    id: "length",
    label: "Length",
    units: [
      u("mm", "Millimetre", 0.001),
      u("cm", "Centimetre", 0.01),
      u("m", "Metre", 1),
      u("km", "Kilometre", 1000),
      u("in", "Inch", 0.0254),
      u("ft", "Foot", 0.3048),
      u("yd", "Yard", 0.9144),
      u("mi", "Mile", 1609.344),
      u("nmi", "Nautical mile", 1852),
    ],
  },
  {
    id: "weight",
    label: "Weight",
    units: [
      u("mg", "Milligram", 1e-6),
      u("g", "Gram", 0.001),
      u("kg", "Kilogram", 1),
      u("t", "Tonne", 1000),
      u("oz", "Ounce", 0.0283495),
      u("lb", "Pound", 0.453592),
    ],
  },
  {
    id: "temperature",
    label: "Temperature",
    units: [u("c", "Celsius", 1), u("f", "Fahrenheit", 1), u("k", "Kelvin", 1)],
  },
  {
    id: "area",
    label: "Area",
    units: [
      u("mm2", "Square millimetre", 1e-6),
      u("cm2", "Square centimetre", 1e-4),
      u("m2", "Square metre", 1),
      u("km2", "Square kilometre", 1e6),
      u("ft2", "Square foot", 0.092903),
      u("acre", "Acre", 4046.86),
      u("hectare", "Hectare", 10000),
    ],
  },
  {
    id: "volume",
    label: "Volume",
    units: [
      u("ml", "Millilitre", 0.001),
      u("l", "Litre", 1),
      u("m3", "Cubic metre", 1000),
      u("gal", "US gallon", 3.78541),
      u("cup", "Cup", 0.24),
      u("floz", "Fluid ounce", 0.0295735),
    ],
  },
  {
    id: "time",
    label: "Time",
    units: [
      u("ms", "Millisecond", 0.001),
      u("s", "Second", 1),
      u("min", "Minute", 60),
      u("h", "Hour", 3600),
      u("d", "Day", 86400),
      u("wk", "Week", 604800),
      u("yr", "Year", 31557600),
    ],
  },
  {
    id: "speed",
    label: "Speed",
    units: [
      u("mps", "Metre / second", 1),
      u("kmph", "Kilometre / hour", 0.277778),
      u("mph", "Mile / hour", 0.44704),
      u("knot", "Knot", 0.514444),
    ],
  },
  {
    id: "pressure",
    label: "Pressure",
    units: [
      u("pa", "Pascal", 1),
      u("kpa", "Kilopascal", 1000),
      u("bar", "Bar", 100000),
      u("psi", "PSI", 6894.76),
      u("atm", "Atmosphere", 101325),
      u("torr", "Torr", 133.322),
    ],
  },
  {
    id: "energy",
    label: "Energy",
    units: [
      u("j", "Joule", 1),
      u("kj", "Kilojoule", 1000),
      u("cal", "Calorie", 4.184),
      u("kcal", "Kilocalorie", 4184),
      u("wh", "Watt hour", 3600),
      u("kwh", "Kilowatt hour", 3.6e6),
      u("ev", "Electronvolt", 1.602176634e-19),
    ],
  },
  {
    id: "power",
    label: "Power",
    units: [
      u("w", "Watt", 1),
      u("kw", "Kilowatt", 1000),
      u("mw", "Megawatt", 1e6),
      u("hp", "Horsepower", 745.7),
их    ],
  },
  {
    id: "data",
    label: "Data storage",
    units: [
      u("bit", "Bit", 0.125),
      u("byte", "Byte", 1),
      u("kb", "Kilobyte", 1024),
      u("mb", "Megabyte", 1024 ** 2),
      u("gb", "Gigabyte", 1024 ** 3),
      u("tb", "Terabyte", 1024 ** 4),
    ],
  },
  {
    id: "angle",
    label: "Angle",
    units: [
      u("deg", "Degree", 1),
      u("rad", "Radian", 57.29577951308232),
      u("grad", "Gradian", 0.9),
      u("turn", "Turn", 360),
    ],
  },
];

/** Temperature needs offsets, so it is handled separately from factor math. */
function tempConvert(value: number, from: string, to: string): number {
  const celsius = from === "c" ? value : from === "f" ? ((value - 32) * 5) / 9 : value - 273.15;
  if (to === "c") return celsius;
  if (to === "f") return (celsius * 9) / 5 + 32;
  return celsius + 273.15;
}

export function convert(value: number, categoryId: string, from: string, to: string): number {
  if (categoryId === "temperature") return tempConvert(value, from, to);
  const category = CATEGORIES.find((c) => c.id === categoryId);
  const a = category?.units.find((x) => x.id === from);
  const b = category?.units.find((x) => x.id === to);
  if (!a || !b) return value;
  return (value * a.factor) / b.factor;
}
