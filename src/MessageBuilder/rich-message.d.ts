import type { AIRich } from './index.js';

export interface RichMessageContent {
    title?: string;
    text?: string | { text: string; [key: string]: any };
    foaText?: string;
    code?: string | { language?: string; lang?: string; code?: string; text?: string };
    table?: any[];
    map?: any[] | { places: any[]; [key: string]: any };
    image?: string | Buffer | Array<string | Buffer> | { url: string | Buffer; [key: string]: any };
    images?: Array<string | Buffer>;
    imgv2?: string | { url: string; preview_url?: string; previewUrl?: string; width?: number; height?: number; [key: string]: any };
    reels?: any | any[];
    metadata?: string;
    tip?: string;
    submessage?: any;
    section?: any | any[];
    html?: string | { html: string; label?: string; title?: string; trustedSources?: string[]; height?: number; [key: string]: any };
    hscroll?: any | any[];
    widget?: any | any[];
    footerAction?: any | any[];
    video?: string | Buffer | { url: string; [key: string]: any } | Array<string | Buffer | { url: string; [key: string]: any }>;
    productSingle?: any;
    productMultiple?: any[];
    post?: any | any[];
    sources?: any[];
    suggestions?: string | string[];
    footer?: string;
    footerSection?: any | any[];
    embeddedScreen?: any | any[];
    contextInfo?: Record<string, any>;
    includesUnifiedResponse?: boolean;
    includesSubmessages?: boolean;
    bypassDownload?: boolean;
    forwarded?: boolean;
    forwardWrapper?: boolean;
    notification?: boolean;
    disclaimerText?: string;
    verification?: string;
    botJid?: string;
    forwardingScore?: number;
    botEntryPointOrigin?: number;
    messageSharing?: boolean;
}

export declare const RICH_MESSAGE_FIELDS: readonly string[];
export declare const applyRichMessage: (ai: AIRich, richMessage: RichMessageContent) => { ai: AIRich; sendOptions: Record<string, any> };
export declare const makeRichMessage: (client: any, richMessage: RichMessageContent) => { ai: AIRich; sendOptions: Record<string, any> };
export declare const sendRichMessage: (sock: any, jid: string, richMessage: RichMessageContent, options?: Record<string, any>) => Promise<any>;
