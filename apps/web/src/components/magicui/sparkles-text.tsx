"use client";

import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

import { cn } from "@/lib/utils";

interface SparklesTextProps {
  /**
   * @default <div />
   * @type ReactElement
   * @description
   * The component to be rendered as the text
   * */
  as?: React.ElementType;

  /**
   * @default ""
   * @type string
   * @description
   * The className of the text
   */
  className?: string;

  /**
   * @required
   * @type string
   * @description
   * The text to be displayed
   * */
  text: string;

  /**
   * @default 10
   * @type number
   * @description
   * The count of sparkles
   * */
  sparklesCount?: number;

  /**
   * @default "{first: '#9E7AFF', second: '#FE8BBB'}"
   * @type string
   * @description
   * The colors of the sparkles
   * */
  colors?: {
    first: string;
    second: string;
  };
}

const DEFAULT_COLORS = {
  first: "#9E7AFF",
  second: "#FE8BBB",
};

const generateSparkle = (color: string) => {
  return `<svg width="21" height="21" viewBox="0 0 21 21" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M9.82531 0.843845C10.0553 0.215178 10.9446 0.215178 11.1746 0.843845L11.8618 2.72026C12.4006 4.19229 12.3916 6.39157 13.5 7.5C14.6084 8.60843 16.8077 8.59935 18.2797 9.13822L20.1561 9.82534C20.7848 10.0553 20.7848 10.9447 20.1561 11.1747L18.2797 11.8618C16.8077 12.4007 14.6084 12.3916 13.5 13.5C12.3916 14.6084 12.4006 16.8077 11.8618 18.2798L11.1746 20.1562C10.9446 20.7848 10.0553 20.7848 9.82531 20.1562L9.13819 18.2798C8.59932 16.8077 8.60839 14.6084 7.5 13.5C6.39157 12.3916 4.19225 12.4007 2.72023 11.8618L0.843814 11.1747C0.215148 10.9447 0.215148 10.0553 0.843814 9.82534L2.72023 9.13822C4.19225 8.59935 6.39157 8.60843 7.5 7.5C8.60843 6.39157 8.59932 4.19225 9.13819 2.72026L9.82531 0.843845Z" fill="${color}"/>
</svg>`;
};

const Sparkle = ({ color, delay, scale }: any) => (
  <motion.span
    key={delay}
    className="pointer-events-none absolute inset-0 block size-full"
    initial={{
      opacity: 0,
      scale: 0,
    }}
    animate={{
      opacity: [0, 1, 0],
      scale: [0, scale, 0],
      rotate: [75, 120, 150],
    }}
    transition={{
      duration: 0.8,
      repeat: Infinity,
      delay,
      repeatDelay: 2,
      ease: "easeInOut",
    }}
    style={{
      maskImage: `url('data:image/svg+xml,${encodeURIComponent(generateSparkle(color))}')`,
      maskRepeat: "no-repeat",
      maskPosition: "center",
      maskSize: "100%",
      backgroundColor: color,
    }}
  />
);

export default function SparklesText({
  text,
  colors = DEFAULT_COLORS,
  className,
  sparklesCount = 10,
  ...props
}: SparklesTextProps) {
  const [key, setKey] = useState(0);

  const sparkles = useMemo(() => {
    const sparkleElements = [];
    for (let i = 0; i < sparklesCount; i++) {
      const color = i % 2 === 0 ? colors.first : colors.second;
      const delay = Math.random() * 2;
      const scale = Math.random() * 1 + 0.3;
      const sparkle = (
        <Sparkle key={i} color={color} delay={delay} scale={scale} />
      );
      sparkleElements.push(sparkle);
    }
    return sparkleElements;
  }, [colors.first, colors.second, sparklesCount]);

  useEffect(() => {
    const interval = setInterval(() => {
      setKey((prev) => prev + 1);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className={cn("text-6xl font-bold", className)}
      {...props}
      key={key}
    >
      <span className="relative inline-block">
        {sparkles}
        <strong>{text}</strong>
      </span>
    </div>
  );
}
