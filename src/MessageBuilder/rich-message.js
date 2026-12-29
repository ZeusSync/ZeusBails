/* Rich message langsung (tanpa AIRich di sisi pemanggil) untuk elaina-baileys.
 *
 * Pemakaian:
 *   await conn.sendMessage(jid, { richMessage: { text: 'Halo', code: { language: 'bash', code: 'npm i' } } })
 *
 * Di belakang layar tetap memakai AIRich, jadi perilaku anti-unduhnya sama:
 * konten bersubmessage proto (text, foaText, code, table, map, image, images,
 * imgv2, reels, metadata, tip, submessage, section berteks, title) default
 * tanpa unifiedResponse sehingga tampil tanpa prompt Unduh. Konten
 * unified-only (html, hscroll/widget, footerAction, video, productSingle,
 * productMultiple, post, sources, suggestions, footer, footerSection,
 * embeddedScreen, section mentah tanpa teks) tetap memakai unifiedResponse
 * secara default; paksa includesUnifiedResponse: false untuk menjadikannya
 * fallback teks tanpa prompt Unduh.
 */
import { AIRich } from './index.js'
import { htmlSection } from './extras.js'

const SEND_OPTION_KEYS = [
    'includesUnifiedResponse',
    'includesSubmessages',
    'bypassDownload',
    'forwarded',
    'forwardWrapper',
    'notification',
    'disclaimerText',
    'verification',
    'botJid',
    'forwardingScore',
    'botEntryPointOrigin',
    'messageSharing'
]

export const RICH_MESSAGE_FIELDS = Object.freeze([
    'title',
    'text',
    'foaText',
    'code',
    'table',
    'map',
    'image',
    'images',
    'imgv2',
    'reels',
    'metadata',
    'tip',
    'submessage',
    'section',
    'html',
    'hscroll',
    'widget',
    'footerAction',
    'video',
    'productSingle',
    'productMultiple',
    'post',
    'sources',
    'suggestions',
    'footer',
    'footerSection',
    'embeddedScreen',
    'contextInfo',
    ...SEND_OPTION_KEYS
])

const isPlainObject = value => !!value && typeof value === 'object' && !Array.isArray(value) && !Buffer.isBuffer(value)

const addImgV2 = (ai, value) => {
    const data = typeof value === 'string' ? { url: value } : value
    if (!isPlainObject(data)) {
        throw new TypeError('richMessage.imgv2 must be a url string or an object')
    }
    const url = data.url ?? data.imageHighResUrl ?? data.highResUrl
    if (!url) {
        throw new TypeError('richMessage.imgv2.url is required')
    }
    const previewUrl = data.preview_url ?? data.previewUrl ?? data.imagePreviewUrl ?? url
    const section = AIRich.newLayout('Single', {
        media: {
            url: previewUrl,
            mime_type: data.mime_type ?? data.mimetype ?? 'image/png',
            width: data.width,
            height: data.height
        },
        imagine_type: 'IMAGINE',
        status: { status: data.status ?? 'READY', update_text: data.update_text },
        __typename: 'GenAIImaginePrimitive'
    })
    const submessage = {
        messageType: 1,
        gridImageMetadata: {
            gridImageUrl: { imagePreviewUrl: previewUrl },
            imageUrls: [
                {
                    imagePreviewUrl: previewUrl,
                    imageHighResUrl: url,
                    sourceUrl: data.sourceUrl ?? data.source_url ?? url
                }
            ]
        }
    }
    return ai._addContent(section, submessage, {})
}

const addHtml = (ai, value) => {
    const data = typeof value === 'string' ? { html: value } : value
    if (!isPlainObject(data) || typeof data.html !== 'string') {
        throw new TypeError('richMessage.html must be an html string or { html, label?, trustedSources?, height? }')
    }
    const section = htmlSection(data.html, {
        trustedSources: data.trustedSources ?? [],
        height: data.height,
        ...(data.typename ? { typename: data.typename } : {})
    })
    const label = data.label ?? data.title
    return ai._addContent(
        section,
        label ? { messageType: 2, messageText: String(label) } : undefined,
        { unifiedOnly: true }
    )
}

const normalizeWidget = item => {
    if (!isPlainObject(item)) return item
    const { buttons, ...rest } = item
    if (buttons === undefined) return item
    return {
        ...rest,
        actions: rest.actions ?? (Array.isArray(buttons) ? buttons : [buttons])
    }
}

/**
 * Terapkan object richMessage ke instance AIRich.
 * Mengembalikan { ai, sendOptions } — sendOptions berisi opsi kirim yang
 * ditulis di dalam richMessage (includesUnifiedResponse, bypassDownload, dst).
 */
export const applyRichMessage = (ai, richMessage) => {
    if (!isPlainObject(richMessage)) {
        throw new TypeError('richMessage must be an object')
    }
    const sendOptions = {}
    let hasContent = false

    for (const [key, value] of Object.entries(richMessage)) {
        if (value === undefined || value === null) continue
        if (SEND_OPTION_KEYS.includes(key)) {
            sendOptions[key] = value
            continue
        }
        switch (key) {
            case 'title':
                ai.setTitle(value)
                hasContent = true
                break
            case 'text':
                if (isPlainObject(value)) {
                    const { text, ...options } = value
                    ai.addText(text, options)
                } else {
                    ai.addText(value)
                }
                hasContent = true
                break
            case 'foaText':
                ai.addFOAText(value)
                hasContent = true
                break
            case 'code': {
                if (typeof value === 'string') {
                    ai.addCode('javascript', value)
                } else if (isPlainObject(value)) {
                    ai.addCode(value.language ?? value.lang ?? 'javascript', value.code ?? value.text)
                } else {
                    throw new TypeError('richMessage.code must be a string or { language, code }')
                }
                hasContent = true
                break
            }
            case 'table':
                ai.addTable(value)
                hasContent = true
                break
            case 'map': {
                if (Array.isArray(value)) {
                    ai.addMap(value)
                } else if (isPlainObject(value)) {
                    const { places, ...options } = value
                    ai.addMap(places, options)
                } else {
                    throw new TypeError('richMessage.map must be an array of places or { places, ...options }')
                }
                hasContent = true
                break
            }
            case 'image': {
                if (isPlainObject(value)) {
                    const { url, ...options } = value
                    ai.addImage(url, options)
                } else {
                    ai.addImage(value)
                }
                hasContent = true
                break
            }
            case 'images':
                ai.addImage(value)
                hasContent = true
                break
            case 'imgv2':
                addImgV2(ai, value)
                hasContent = true
                break
            case 'reels':
                ai.addReels(value)
                hasContent = true
                break
            case 'metadata':
                ai.addMetadata(value)
                hasContent = true
                break
            case 'tip':
                ai.addTip(value)
                hasContent = true
                break
            case 'submessage':
                ai.addSubmessage(value)
                hasContent = true
                break
            case 'section': {
                const sections = Array.isArray(value) ? value : [value]
                for (const item of sections) {
                    if (isPlainObject(item) && (item.section || item.text !== undefined || item.submessage !== undefined) && !item.view_model) {
                        const { section, ...options } = item
                        ai.addSection(section, options)
                    } else {
                        ai.addSection(item)
                    }
                }
                hasContent = true
                break
            }
            case 'html':
                addHtml(ai, value)
                hasContent = true
                break
            case 'hscroll':
            case 'widget': {
                const items = Array.isArray(value) ? value.map(normalizeWidget) : normalizeWidget(value)
                ai.addWidget(items)
                hasContent = true
                break
            }
            case 'footerAction':
                ai.addFooterAction(value)
                hasContent = true
                break
            case 'video': {
                if (isPlainObject(value) && value.autoFill === undefined && typeof value.url === 'string') {
                    // URL video contoh/eksternal jangan di-fetch untuk autoFill
                    // kecuali pemanggil memintanya eksplisit.
                    ai.addVideo(value, { autoFill: false })
                } else if (typeof value === 'string') {
                    ai.addVideo(value, { autoFill: false })
                } else {
                    ai.addVideo(value)
                }
                hasContent = true
                break
            }
            case 'productSingle':
                ai.addProduct(isPlainObject(value) ? value : value?.[0])
                hasContent = true
                break
            case 'productMultiple':
                ai.addProduct(Array.isArray(value) ? value : [value])
                hasContent = true
                break
            case 'post':
                ai.addPost(value)
                hasContent = true
                break
            case 'sources':
                ai.addSource(value)
                hasContent = true
                break
            case 'suggestions':
                ai.addSuggest(value)
                hasContent = true
                break
            case 'footer':
                ai.setFooter(value)
                hasContent = true
                break
            case 'footerSection': {
                const sections = Array.isArray(value) ? value : [value]
                for (const section of sections) ai.addFooterSection(section)
                hasContent = true
                break
            }
            case 'embeddedScreen': {
                const screens = Array.isArray(value) ? value : [value]
                for (const screen of screens) ai.addEmbeddedScreen(screen)
                hasContent = true
                break
            }
            case 'contextInfo':
                ai.setContextInfo(value)
                break
            default:
                throw new TypeError(
                    `richMessage.${key} is not supported. Supported fields: ${RICH_MESSAGE_FIELDS.join(', ')}`
                )
        }
    }

    if (!hasContent) {
        throw new TypeError('richMessage needs at least one content field (text, code, table, image, ...)')
    }
    return { ai, sendOptions }
}

export const makeRichMessage = (client, richMessage) => {
    const ai = new AIRich(client)
    return applyRichMessage(ai, richMessage)
}

export const sendRichMessage = async (sock, jid, richMessage, options = {}) => {
    if (!sock) throw new TypeError('sendRichMessage requires a socket')
    if (!jid) throw new TypeError('sendRichMessage requires a target jid')
    const { ai, sendOptions } = makeRichMessage(sock, richMessage)
    return ai.send(jid, { ...sendOptions, ...options })
}
