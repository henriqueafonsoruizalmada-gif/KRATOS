import json
from science import ledger,update
records=json.loads(ledger.read_text())
count=len(records)
update(records,[dict(records[0],pmid=None,doi=records[0]['doi'].upper()),dict(records[1],doi=None)],'test')
assert len(records)==count
print('Deduplication OK')
