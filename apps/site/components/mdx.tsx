import defaultMdxComponents from 'fumadocs-ui/mdx';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import { File, Files, Folder } from 'fumadocs-ui/components/files';
import { Accordion, Accordions } from 'fumadocs-ui/components/accordion';
import { TypeTable } from 'fumadocs-ui/components/type-table';
import { ImageZoom } from 'fumadocs-ui/components/image-zoom';
import { InlineTOC } from 'fumadocs-ui/components/inline-toc';
import type { MDXComponents } from 'mdx/types';
import { Verdict } from './verdict';
import { Face, FamilyStrip } from './family';
import { Diagram } from './diagram';
import * as Kit from './docs-kit';
import * as ArticleKit from './article/kit';
import { BranchBars, InstinctTimeline, OfflineGateChart, ResistanceChart } from './data/charts';
import { SeeItLive } from './data/see-it-live';
import { CourtBeams } from './landing/court-beams';
import { PageVerdicts } from './landing/page-verdicts';
import { MemoryTerminal } from './landing/products';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    // Every Markdown image can be clicked to zoom.
    img: (props) => <ImageZoom {...(props as React.ComponentProps<typeof ImageZoom>)} />,
    Step,
    Steps,
    Tab,
    Tabs,
    File,
    Files,
    Folder,
    Accordion,
    Accordions,
    TypeTable,
    InlineTOC,
    Verdict,
    Face,
    FamilyStrip,
    Diagram,
    BranchBars,
    InstinctTimeline,
    ResistanceChart,
    OfflineGateChart,
    SeeItLive,
    CourtBeams,
    PageVerdicts,
    MemoryTerminal,
    ...Kit,
    ...ArticleKit,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
