"""Triagem bibliográfica sem alterar prescrições."""
import datetime as dt
import json
import pathlib
import urllib.parse
import urllib.request

ledger = pathlib.Path('studies.json')
policy = {
    'potência': 'Após adaptação, volume baixo e saltos apenas sob supervisão para adultos elegíveis',
    'força': 'Duas ou três séries submáximas e descanso mínimo de 48 horas entre sessões',
    'resistência': 'Base leve e intervalos submáximos apenas para corredores elegíveis, reduzir carga com fadiga'
}

def keys(r):
    return {(k, str(r[k]).strip().lower()) for k in ('pmid','doi','pmcid') if r.get(k)} or {('title',r['title'].casefold())}

def update(records, hits, today):
    seen=set().union(*(keys(r) for r in records))
    for h in hits:
        ids=keys(h)
        duplicate=bool(ids & seen)
        seen.update(ids)
        if duplicate:
            continue
        title=h['title'].lower()
        design=title+' '+h.get('pubType','').lower()
        rank=next((label for words,label in [
            (['meta-analysis','systematic review','guideline','position stand'],'A · síntese ou diretriz'),
            (['randomized','randomised'],'B · possível ensaio randomizado')
        ] if any(w in design for w in words)),'C · verificar desenho')
        topic='potência' if any(w in title for w in ['power','jump','plyometric','sprint']) else 'resistência' if 'endurance' in title else 'força'
        relevant=any(w in title for w in ['combat sport','martial art','judo','karate','boxing','wrestling','taekwondo'])
        proposal='Reavaliar dose e desfechos do protocolo' if relevant and rank[0] in 'AB' else 'Manter protocolo e verificar aplicabilidade'
        records.append(dict(title=h['title'],pmid=h.get('pmid'),doi=h.get('doi'),pmcid=h.get('pmcid'),
            publication=h.get('firstPublicationDate'),found=str(today),screen=rank,topic=topic,
            baseline=policy[topic],proposal=proposal,status='Pendente de revisão humana'))

def fetch(today):
    query='(TITLE_ABS:"combat sports" OR TITLE_ABS:"martial arts" OR TITLE_ABS:judo OR TITLE_ABS:taekwondo) AND (TITLE_ABS:strength OR TITLE_ABS:power OR TITLE_ABS:endurance OR TITLE_ABS:plyometric) AND FIRST_IDATE:['+str(today-dt.timedelta(days=21))+' TO '+str(today)+']'
    cursor='*'
    while cursor:
        params=urllib.parse.urlencode(dict(query=query,format='json',pageSize=100,cursorMark=cursor))
        with urllib.request.urlopen('https://www.ebi.ac.uk/europepmc/webservices/rest/search?'+params,timeout=45) as response:
            result=json.load(response)
        hits=result['resultList']['result']
        yield from hits
        if len(hits)<100 or cursor==result.get('nextCursorMark'):
            break
        cursor=result.get('nextCursorMark')

if __name__=='__main__':
    today=dt.date.today()
    records=json.loads(ledger.read_text())
    update(records,fetch(today),today)
    ledger.write_text(json.dumps(records,indent=2,ensure_ascii=False)+'\n')
