import React, { useEffect, useCallback, useMemo } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../../components/ui/accordion";
import { Button } from "../ui/button";
import ReactMarkdown from "react-markdown";
import { useQuestionStore } from "~/utils/store/questionStore";
import { useState } from "react";
import { ChunkDisplay } from "./ChunkDisplay";
import { BackendClient } from "~/api/backend";
import { Textarea } from "../ui/textarea";
import { SquarePen, SendHorizontal } from "lucide-react";
import { Slider } from "../ui/slider";
import { type PdfData } from "~/pages/documents";
import { Input } from "../ui/input";
import { cn } from "~/lib/utils";
import MarkdownRenderer from "../MarkdownRenderer";

// Memoized AccordionItem to prevent unnecessary re-renders
const MemoizedAccordionItem = React.memo(AccordionItem);

const AccordionComponent = ({
  fetchQueryResponse,
}: {
  fetchQueryResponse: (question: string, index: number) => Promise<void>;
}) => {
  // Use selectors to minimize state changes that affect re-renders
  const backendClient = new BackendClient(document);
  const queries = useQuestionStore((state) => state.queries);
  const responses = useQuestionStore((state) => state.responses);
  const setActiveQuery = useQuestionStore((state) => state.setActiveQuery);
  const setActiveChunkIndex = useQuestionStore(
    (state) => state.setActiveChunkIndex
  );
  const activeQuery = useQuestionStore((state) => state.activeQuery);
  const changeResponse = useQuestionStore((state) => state.changeResponse);
  const changeQueryatIndex = useQuestionStore(
    (state) => state.changeQueryatIndex
  );
  const changeApiResponse = useQuestionStore(
    (state) => state.changeApiResponse
  );
  const setActiveChunk = useQuestionStore((state) => state.setActiveChunk);

  // Local state
  const [isEditing, setIsEditing] = useState(false);
  const [isQuesEditing, setIsQuesEditing] = useState(false);
  const [indexWithEditQuestion, setIndexWithEditQuestion] = useState(-1);
  const [editableResponse, setEditableResponse] = useState("");
  const [editableQuestion, setEditableQuestion] = useState("");
  const [isHovered, setIsHovered] = useState(false);
  const [isQuesHovered, setIsQuesHovered] = useState<boolean>(false);
  const [score, setScore] = useState<number>(80); // Initialize with default score
  const [loading, setLoading] = useState<boolean>(false);

  // Memoized apiResponse to avoid unnecessary renders
  const apiResponse = useQuestionStore((state) =>
    state.apiResponse.find((res) => res.queryIndex === activeQuery)
  );
  const allApiResponses = useQuestionStore((state) => state.apiResponse);

  // Memoized callbacks
  const handleSaveResponse = useCallback(async () => {
    if (queries[activeQuery] && editableResponse !== "") {
      try {
        await backendClient.saveQna(
          "/save-qna/",
          queries[activeQuery] || "",
          editableResponse
        );
        setIsEditing(false);
      } catch (e) {
        console.log("error saving response", e);
      }
    }
  }, [queries, activeQuery, editableResponse]);

  const handleQueryWithScore = useCallback(async () => {
    if (queries[activeQuery]) {
      try {
        setLoading(true);
        const res = await backendClient.fetchQueryWithScore(
          "/processquery/",
          queries[activeQuery] || "",
          score
        );
        if (res) {
          const apiRes = {
            queryIndex: activeQuery,
            reponseMessage: res.message,
            confidence_score: score,
            chunks: res.Chunks,
            files: res.pdf_data.map((data: PdfData) => ({
              id: data.pdf_name,
              filename: data.pdf_name,
              url: data.url,
              type: data.type,
            })),
          };
          changeApiResponse(activeQuery, apiRes);
          changeResponse(activeQuery, res.message);
        }
      } catch (e) {
        console.log("error saving response", e);
      } finally {
        setLoading(false);
      }
    }
  }, [queries, activeQuery, score, changeApiResponse, changeResponse]);

  const handleQueryWithQuesChange = useCallback(async () => {
    changeQueryatIndex(activeQuery, editableQuestion);
    if (!apiResponse) {
      fetchQueryResponse(editableQuestion, activeQuery)
        .then(() => {
          console.log("Response saved successfully");
        })
        .catch((error) => {
          console.error("Failed to save response", error);
        });
      return;
    }
    setIsQuesEditing(false);

    try {
      setLoading(true);
      const res = await backendClient.fetchQueryWithScore(
        "/processquery/",
        editableQuestion || "",
        score
      );
      if (res) {
        const apiRes = {
          queryIndex: activeQuery,
          reponseMessage: res.message,
          confidence_score: score,
          chunks: res.Chunks,
          files: res.pdf_data.map((data: PdfData) => ({
            id: data.pdf_name,
            filename: data.pdf_name,
            url: data.url,
            type: data.type,
          })),
        };
        changeApiResponse(activeQuery, apiRes);
        changeResponse(activeQuery, res.message);
      }
    } catch (e) {
      console.log("error saving response", e);
    } finally {
      setLoading(false);
    }
  }, [
    changeQueryatIndex,
    activeQuery,
    editableQuestion,
    apiResponse,
    fetchQueryResponse,
    score,
    changeApiResponse,
    changeResponse,
  ]);

  // Update score when activeQuery changes
  useEffect(() => {
    setScore(apiResponse?.confidence_score || 80);
  }, [activeQuery, apiResponse]);

  // Memoize score change handler to prevent unnecessary renders
  const handleScoreChange = useCallback((value: number[]) => {
    setScore(value?.[0] || 80);
  }, []);

  return (
    <Accordion
      type="single"
      collapsible
      className="flex-col gap-y-4 p-4"
      defaultValue={`item-0`}
    >
      {queries.map((query, i) => (
        <MemoizedAccordionItem
          style={{
            border:
              activeQuery === i ? "1px solid #e5e7eb" : "1px solid #e5e7eb",
            transition: "border 0.3s ease",
          }}
          value={`item-${i}`}
          className={cn(
            responses.find((res) => res.queryIndex === i)
              ? "bg-white text-left"
              : "bg-gray-100 text-left",
            "border-1 overflow-x-auto rounded-lg border-gray-200 shadow-sm",
            i !== 0 && "mt-4"
          )}
          key={i}
        >
          <AccordionTrigger
            className={"px-4 py-3"}
            onMouseEnter={() => {
              if (activeQuery === i) {
                setIsQuesHovered(true);
              }
            }}
            onMouseLeave={() => setIsQuesHovered(false)}
            onClick={() => {
              if (!isQuesEditing) {
                setActiveQuery(i);
              }
              const currApiResponse = allApiResponses.find(
                (res) => res.queryIndex === i
              );
              setScore(currApiResponse?.confidence_score || 80);
              setActiveChunk(currApiResponse?.chunks[0]?.chunk || "");
              setActiveChunkIndex(-1);

              if (!currApiResponse)
                fetchQueryResponse(query, i)
                  .then(() => {
                    console.log("Response saved successfully");
                    setLoading(false);
                  })
                  .catch((error) => {
                    console.error("Failed to save response", error);
                  });
            }}
          >
            {!isQuesEditing ? (
              <div className="relative flex items-center gap-4 ">
                <h1 className="flex items-center gap-3 text-[14px] font-bold ">
                  <span className="flex h-4 w-4 items-center justify-center rounded-full border-2 border-none bg-[#FFA554] p-3 text-[8px] text-[#FFF0E3]">
                    {i + 1}
                  </span>
                  {query}
                </h1>
                {activeQuery === i && (
                  <div
                    className="z-20 mt-1 justify-end hover:cursor-pointer"
                    onClick={() => {
                      setIsQuesEditing(true);
                      setIndexWithEditQuestion(i);
                      setEditableQuestion(query || "");
                    }}
                  >
                    <SquarePen color="black" strokeWidth={1.25} size={20} />
                  </div>
                )}
              </div>
            ) : (
              <>
                {indexWithEditQuestion === i ? (
                  <div className="relative flex w-[95%] justify-between">
                    <Input
                      className="w-full"
                      value={editableQuestion}
                      onChange={(e) => {
                        setEditableQuestion(e.target.value);
                      }}
                    ></Input>
                    <div className="absolute right-1 top-2 bg-white">
                      <SendHorizontal
                        onClick={() => {
                          handleQueryWithQuesChange().catch((error) => {
                            console.error("Failed to save response", error);
                          });
                        }}
                        size={20}
                        className=""
                        strokeWidth={1.25}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-around">
                    <h1>{query}</h1>
                    <hr />
                    {isQuesHovered && (
                      <div
                        className="hover:cursor-pointer"
                        onClick={() => {
                          setIsQuesEditing(true);
                          setIndexWithEditQuestion(i);
                          setEditableQuestion(query || "");
                        }}
                      >
                        <SquarePen strokeWidth={1.25} size={20} className="" />
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </AccordionTrigger>
          <AccordionContent className="mb-0 h-full bg-[#FCFCFC] px-4 pt-4 text-gray-700">
            {!loading ? (
              <>
                {apiResponse ? (
                  <>
                    {!isEditing ? (
                      <>
                        <div
                          className="relative flex h-full w-full justify-between rounded-xl "
                          onMouseEnter={() => setIsHovered(true)}
                          onMouseLeave={() => setIsHovered(false)}
                        >
                          <MarkdownRenderer
                            content={
                              responses.find((res) => res.queryIndex === i)
                                ?.reponseMessage ?? ""
                            }
                          />
                          <div
                            className="h-full hover:cursor-pointer"
                            onClick={() => {
                              setIsEditing(true);
                              setEditableResponse(
                                apiResponse.reponseMessage || ""
                              );
                            }}
                          >
                            <SquarePen strokeWidth={1.25} size={20} />
                          </div>
                        </div>
                        <ChunkDisplay />
                        <div className="mt-4 flex justify-center gap-x-1">
                          {" "}
                          <hr className="my-auto mr-2 h-[1.25px] w-[100%] bg-slate-900" />
                          <p className="flex-2 text-[12px] font-semibold text-gray-400">
                            CONFIDENCE
                          </p>
                          <hr className="my-auto ml-2 h-[1.25px] w-[100%] bg-slate-900" />
                        </div>
                        <div className="mt-2 flex w-full gap-x-2">
                          <Slider
                            defaultValue={[score]}
                            max={100}
                            step={1}
                            value={[score]}
                            onValueCommit={() => {
                              handleQueryWithScore().catch((error) => {
                                console.error("Failed to save response", error);
                              });
                            }}
                            onValueChange={handleScoreChange}
                          />
                          <h1 className="rounded-md border p-[6px] text-[10px] font-black">
                            {score}%
                          </h1>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="w-full">
                          <Textarea
                            value={editableResponse}
                            onChange={(e) =>
                              setEditableResponse(e.target.value)
                            }
                            className="h-32 w-full rounded border p-2"
                          />
                        </div>
                        <hr className="my-4" />
                        <div className="mt-2 flex w-full justify-between gap-2">
                          <Button
                            variant={"outline"}
                            onClick={() => setIsEditing(false)}
                            className="bg-transparent text-[12px]"
                          >
                            Cancel
                          </Button>
                          <Button
                            className="self-end text-[12px]"
                            onClick={() => {
                              handleSaveResponse()
                                .then(() => {
                                  console.log("Response saved successfully");
                                })
                                .catch((error) => {
                                  console.error(
                                    "Failed to save response",
                                    error
                                  );
                                });
                            }}
                          >
                            Save Response
                          </Button>
                        </div>
                      </>
                    )}
                  </>
                ) : (
                  <>
                    <div className="loader h-4 w-4 rounded-full border-2 border-gray-200 ease-linear"></div>
                    <p className="mr-1">processing</p>
                  </>
                )}
              </>
            ) : (
              <div className="flex w-full justify-center">
                <div className="loader h-4 w-4 rounded-full border-2 border-gray-200 ease-linear"></div>
              </div>
            )}
          </AccordionContent>
        </MemoizedAccordionItem>
      ))}
    </Accordion>
  );
};

export default AccordionComponent;
