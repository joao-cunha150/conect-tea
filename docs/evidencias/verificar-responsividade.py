# Verifica se alguma tela permite rolagem horizontal em 360, 768 e 1920 px.
# Requer: pip install playwright && playwright install chromium; API rodando em http://localhost:3333
import asyncio
from playwright.async_api import async_playwright
B='http://localhost:3333/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for w in (360,768,1920):
            ctx=await b.new_context(viewport={'width':w,'height':900}); pg=await ctx.new_page()
            await pg.goto(B+'entrar.html'); await pg.wait_for_timeout(400)
            await pg.fill('input[type=email]','demo@conecttea.local'); await pg.fill('input[type=password]','123456'); await pg.click('button[type=submit]'); await pg.wait_for_url('**/painel.html')
            bad=[]
            for u in ['index.html','painel.html','explorar.html','biblioteca.html','artigo.html?id=204','chat.html','favoritos.html','meu-plano.html','configuracoes-perfil.html','configuracoes-ferramentas.html']:
                await pg.goto(B+u); await pg.wait_for_timeout(700)
                ov=await pg.evaluate("(()=>{window.scrollTo(500,0);const x=window.scrollX;window.scrollTo(0,0);return x})()")
                if ov>1: bad.append((u,ov))
            print(w,'overflow:',bad or 'nenhum')
            await ctx.close()
        await b.close()
asyncio.run(main())
