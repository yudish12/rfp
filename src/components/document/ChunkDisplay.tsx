import { useState } from "react";
import { usePdfFocus } from "~/context/pdf";
import { cn } from "~/lib/utils";
import { Citation } from "~/types/conversation";
import { useQuestionStore } from "~/utils/store/questionStore";

export const ChunkDisplay = () => {
  const { setPdfFocusState } = usePdfFocus();
  const activeQuery = useQuestionStore((state) => state.activeQuery);
  const apiResponse = useQuestionStore((state) =>
    state.apiResponse.find((res) => res.queryIndex === activeQuery)
  );
  const setActiveChunk = useQuestionStore((state) => state.setActiveChunk);
  const setActiveChunkIndex = useQuestionStore(
    (state) => state.setActiveChunkIndex
  );
  const activeChunkIndex = useQuestionStore((state) => state.activeChunkIndex);
  const [cnt, setCnt] = useState(0);

  const handleCitationClick = (
    documentId: string,
    pageNumber: number,
    citation: Citation
  ) => {
    setPdfFocusState({ documentId, pageNumber, citation });
  };
  const handleClickTwice = (
    documentId: string,
    pageNumber: number,
    chunk: string,
    pdfName: string,
    i: number
  ) => {
    const citation: Citation = {
      documentId: pdfName,
      snippet: chunk,
      pageNumber: pageNumber,
      highlightColor: "yellow",
    };

    setActiveChunkIndex(i);
    setActiveChunk(chunk);
    handleCitationClick(documentId, pageNumber, citation);

    if (cnt === 0) {
      setCnt(1);
      setTimeout(() => {
        const element = document.getElementById(`chunkid-${i}`);
        // console.log("element",element);

        if (element) {
          // console.log("click once more");
          element.click();
        }
        setTimeout(() => {
          setCnt(0);
        }, 1200);
      }, 500);
    }
  };
  // console.log("cnt",cnt);

  return (
    <div className="mt-4 flex flex-nowrap gap-x-4 overflow-x-auto">
      {apiResponse &&
        apiResponse?.chunks.map((d, i) => {
          return (
            <div
              id={`chunkid-${i}`}
              key={i}
              onClick={() =>
                handleClickTwice(
                  d.pdfName || "",
                  d.pageno,
                  d.chunk,
                  d.pdfName || "",
                  i
                )
              }
              className={cn(
                "flex h-[60px] w-[165px] flex-shrink-0 items-center justify-center gap-[0.25rem] rounded-md border-[1px] border-[#FFA554] p-2 text-[12px] text-gray-700 hover:cursor-pointer",
                i === activeChunkIndex ? "bg-[#FFF1E5]" : "bg-white"
              )}
            >
              <div className="h-[80%] w-1 rounded-lg bg-[#FFA554]"></div>
              <p
                className="self-center overflow-hidden text-ellipsis whitespace-normal px-1 text-[10px]"
                style={{
                  display: "-webkit-box",
                  WebkitLineClamp: 4,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",

                  lineHeight: "1.25",
                  textOverflow: "ellipsis",
                }}
              >
                {d.chunk.substring(0, 55) + "..."}
              </p>
            </div>
          );
        })}
    </div>
  );
};
