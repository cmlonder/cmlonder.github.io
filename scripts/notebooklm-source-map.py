"""NotebookLM 0.8.6 ham envanterinden kaynak bağlarını oku."""
import asyncio
import json
import sys

from notebooklm import NotebookLMClient
from notebooklm.rpc import RPCMethod


async def main():
    notebook = sys.argv[1]
    async with NotebookLMClient.from_storage(backend="web") as client:
        payload = await client.raw.call(
            RPCMethod.LIST_ARTIFACTS,
            [[2], notebook, 'NOT artifact.status = "ARTIFACT_STATUS_SUGGESTED"'],
        )
    rows = payload[0]
    if not isinstance(rows, list):
        raise ValueError("NotebookLM çıktı envanteri biçimi değişti")
    result = {}
    for row in rows:
        links = row[3]
        if not links:
            continue
        # Bu alanın biçimi değişirse başlığa göre eşleştirme yapmadan dur.
        source_ids = [link[0][0] for link in links]
        if not all(isinstance(source_id, str) for source_id in source_ids):
            raise ValueError("NotebookLM kaynak ilişkisi biçimi değişti")
        result[row[0]] = list(dict.fromkeys(source_ids))
    print(json.dumps(result))


if __name__ == "__main__":
    asyncio.run(main())
