import * as cheerio from 'cheerio'

export default defineEventHandler(async (event) => {
    const query = getQuery(event);
    const targetUrl = query.url as string;

    if(!targetUrl){ throw createError ({statusCode: 400, message: 'URL is required' })};
    
    try{
        const response = await $fetch(targetUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });
        const $ = cheerio.load(response as string);
        const links: Array<Record<string, string>> = [];
        // Находим все ссылки на странице 
        $("a.title").each((index, element) => {
            // вытаскиваем ссылку 
            const link = $(element).attr('href')!;
            // вытаскиваем название
            const title = $(element).text().trim();
            links.push({ title, link });
        });
        return links;
    } catch (error) {
        if (error instanceof Error) {
            console.error('Ошибка при парсинге основной страницы:', error.message);
            return [];
        }
    }
})