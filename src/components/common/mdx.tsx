import { MDXRemote, type MDXRemoteProps } from 'next-mdx-remote/rsc';
import Image, { type ImageProps } from 'next/image';
import type React from 'react';
import { CodeBlock } from './code-block';
import { CustomLink } from './custom-link';

type TableProps = {
  data: {
    headers: string[];
    rows: string[][];
  };
};

function Table({ data }: TableProps) {
  const headers = data.headers.map((header, index) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: static columns, never reordered
    <th key={index}>{header}</th>
  ));
  const rows = data.rows.map((row, index) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: static rows, never reordered
    <tr key={index}>
      {row.map((cell, cellIndex) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static cells, never reordered
        <td key={cellIndex}>{cell}</td>
      ))}
    </tr>
  ));

  return (
    <table>
      <thead>
        <tr>{headers}</tr>
      </thead>
      <tbody>{rows}</tbody>
    </table>
  );
}

function createImage({ alt, src, ...props }: ImageProps & { src: string }) {
  if (!src) {
    console.error("Image requires a valid 'src' property.");
    return null;
  }

  return (
    <Image
      className="my-8 h-auto w-full rounded-lg object-contain"
      alt={alt}
      src={src}
      {...props}
    />
  );
}

function slugify(str: string): string {
  return str
    .toString()
    .toLowerCase()
    .trim() // Remove whitespace from both ends of a string
    .replace(/\s+/g, '-') // Replace spaces with -
    .replace(/&/g, '-and-') // Replace & with 'and'
    .replace(/[^\w-]+/g, '') // Remove all non-word characters except for -
    .replace(/--+/g, '-'); // Replace multiple - with single -
}

function createHeading(level: 1 | 2 | 3 | 4 | 5 | 6) {
  const Tag = `h${level}` as const;
  // biome-ignore lint/correctness/noComponentHookFactories: called once per level at module scope, so each component is stable
  const CustomHeading = ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => {
    const slug = slugify(children as string);

    const headingStyle = () => {
      switch (level) {
        case 1:
          return 'text-3xl md:text-4xl  font-medium font-mono';
        case 2:
          return 'text-2xl md:text-3xl  font-medium font-mono';
        case 3:
          return 'text-xl md:text-2xl  font-medium font-mono';
        case 4:
          return 'text-lg md:text-xl  font-medium font-mono';
        case 5:
          return 'text-md md:text-lg  font-medium font-mono';
        case 6:
          return 'text-sm md:text-base  font-medium font-mono';
      }
    };

    return (
      <Tag
        {...props}
        id={slug}
        className={`mt-10 mb-3 scroll-mt-24 ${headingStyle()} ${props.className || ''}`}
      >
        {children}
      </Tag>
    );
  };

  CustomHeading.displayName = `Heading${level}`;

  return CustomHeading;
}

function createParagraph({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={className || 'prose mt-2 mb-3'} {...props}>
      {children}
    </p>
  );
}

const components = {
  p: createParagraph as any,
  h1: createHeading(1) as any,
  h2: createHeading(2) as any,
  h3: createHeading(3) as any,
  h4: createHeading(4) as any,
  h5: createHeading(5) as any,
  h6: createHeading(6) as any,
  img: createImage as any,
  a: CustomLink as any,
  Table,
  CodeBlock,
};

type CustomMDXProps = MDXRemoteProps & {
  components?: typeof components;
};

export function CustomMDX(props: CustomMDXProps) {
  return <MDXRemote {...props} components={{ ...components, ...(props.components || {}) }} />;
}
