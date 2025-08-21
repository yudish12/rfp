import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { PdfFocusProvider } from "~/context/pdf";
import AccordionComponent from "~/components/document/Accordion";
import DisplayMultiplePdfs from "~/components/pdf-viewer/DisplayMultiplePdfs";
import { BiArrowBack } from "react-icons/bi";
import useIsMobile from "~/hooks/utils/useIsMobile";
import { BackendClient } from "~/api/backend";
import { useQuestionStore, clearData } from "~/utils/store/questionStore";
import MobileWarningComponent from "~/components/document/MobileWarningComponent";
import { type Chunk } from "~/utils/store/questionStore";

export interface PdfData {
  pdf_name: string;
  url: string;
  type: string;
}

export interface ApiResponse {
  message: string;
  Chunks: Chunk[];
  pdf_data: PdfData[];
}

export default function Conversation() {
  const router = useRouter();
  const { isMobile } = useIsMobile();
  const [loading, setLoading] = useState(true);
  const backendClient = new BackendClient(document);
  const addResponse = useQuestionStore((state) => state.addResponse);
  const activeQuery = useQuestionStore((state) => state.activeQuery);
  const setActiveQuery = useQuestionStore((state) => state.setActiveQuery);
  const queries = useQuestionStore((state) => state.queries);
  const addApiResponse = useQuestionStore((state) => state.addApiResponse);
  const apiResponse = useQuestionStore((state) =>
    state.apiResponse.find((res) => res.queryIndex === activeQuery)
  );
  const setActiveChunk = useQuestionStore((state) => state.setActiveChunk);
  const activeChunk = useQuestionStore((state) => state.activeChunk);

  const fetchQueryResponse = async (question: string, index: number) => {
    try {
      const responseData = await backendClient.fetchQueryWithScore(
        "/processquery/",
        question,
        80
      );
      if (responseData) {
        addResponse(responseData.message, index);
        addApiResponse({
          queryIndex: index,
          reponseMessage: responseData.message,
          confidence_score: 80,
          chunks: responseData.Chunks,
          files: responseData.pdf_data.map((data: PdfData) => ({
            id: data.pdf_name,
            filename: data.pdf_name,
            url: data.url,
            type: data.type,
          })),
        });
        if (
          index === 0 &&
          responseData?.pdf_data[0]?.type === "csv" &&
          !activeChunk &&
          responseData?.Chunks[0]?.chunk
        ) {
          setActiveChunk(responseData.Chunks[0].chunk);
          // setActiveChunkIndex(0);
        }
      } else {
        addResponse(
          "Enough information is not available to answer the question",
          index
        );
        addApiResponse({
          queryIndex: index,
          reponseMessage:
            "Enough information is not available to answer the question",
          confidence_score: 80,
          chunks: [],
          files: [],
        });
      }
      setLoading(false);
    } catch (e) {
      console.error(`Error fetching data for query index ${index}:`, e);
    }
  };

  useEffect(() => {
    if (apiResponse) {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (queries[0] && queries.length > 0) {
      setActiveQuery(0);
      fetchQueryResponse(queries[0], 0)
        .then(() => {
          console.log("Response saved successfully");
        })
        .catch((error) => {
          console.error("Failed to save response", error);
        });
    }
  }, []);

  if (isMobile) {
    return <MobileWarningComponent />;
  }

  return (
    <>
      <PdfFocusProvider>
        <div className="flex h-[100vh] w-full items-center">
          <div className="flex h-[100vh] w-[50vw] flex-col items-center border-r-2 bg-white">
            <div className=" flex h-[66px] w-full items-center justify-between border-b-2 ">
              <div className="flex w-full items-center justify-between">
                <button
                  onClick={() => {
                    clearData();
                    router
                      .push("/")
                      .catch(() => console.error("error navigating home"));
                  }}
                  className="ml-4 flex items-center justify-center rounded px-2 font-light text-[#9EA2B0] hover:text-gray-900"
                >
                  <BiArrowBack className="mr-1" /> Back to Document Selection
                </button>
              </div>
            </div>
            <div className="flex h-full w-[44vw] flex-grow flex-col overflow-scroll ">
              <div className="mx-auto flex h-full w-[100%] flex-col text-left">
                <AccordionComponent fetchQueryResponse={fetchQueryResponse} />
              </div>
            </div>
          </div>
          <div className="h-[100vh] w-full">
            {loading ? (
              <div className="flex h-full w-full items-center justify-center ">
                <h1>loading...</h1>
              </div>
            ) : (
              <>
                <DisplayMultiplePdfs fileUrls={apiResponse?.files || []} />
              </>
            )}
          </div>
        </div>
      </PdfFocusProvider>
    </>
  );
}
