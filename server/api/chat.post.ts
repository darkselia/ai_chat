import {promptLengthLimit} from "~/shared/constants";
import { createError } from 'h3'

export default defineEventHandler(async (event) => {
    const request = await readBody(event)
    const trimRequest = JSON.stringify(request).slice(0, promptLengthLimit).trim()

    const answer= await getAIAnswer(trimRequest, event)
    //const answer = "This is a placeholder answer."

    return answer

});

async function getAIAnswer(trimRequest: string, event: any) {
    let response: any
    try {
        response = await event
            .context
            .cloudflare
            .env
            .AI
            .run(
                '@cf/openai/gpt-oss-20b',
                {
                    instructions: 'You are a helpfully assistant. DO NOT write roles.',
                    input: trimRequest
                }
            )
    } catch (error: any) {
        throw createError({
            statusCode: error?.statusCode ?? 500,
            statusMessage: error?.statusMessage ?? error?.message ?? 'AI request failed'
        })
    }

    const status = response?.status
    console.log('AI response status:', status)
    if (response?.error || (status !== 'completed')) {
        throw createError({
            statusCode: status ?? 500,
            statusMessage: response?.message ?? 'AI request failed'
        })
    }

    const text = response
        ?.output
        ?.find((v: any) => v.type === 'message')
        ?.content
        ?.find((v: any) => v.type === 'output_text')
        ?.text

    if (!text) {
        throw createError({
            statusCode: 502,
            statusMessage: 'AI response format is invalid'
        })
    }

    console.log(response)
    return text
}