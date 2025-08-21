"use client";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { useQuestionStore } from "~/utils/store/questionStore";
import { Button } from "../ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import Container from "../ui/container";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Input } from "../ui/input";
import { useAuth, useUser, useSession } from "@clerk/nextjs";
import Auth from "./auth";
import ExcelInput from "./ExcelInput";
import Image from "next/image";
import PdfInput from "./PdfInput";
import { checkUserRole } from "~/utils/userUtils";
import { add, get, set } from "lodash";
import { BackendClient } from "~/api/backend";
import { useFileStore, useFetchFiles } from "~/utils/store/fileStore";
import { LuPlus } from "react-icons/lu";
import Trash from "public/icons/Trash";
import { TagsInput } from "react-tag-input-component";

export const TitleAndDropdown = () => {
  const backendClient = new BackendClient(document);
  const router = useRouter();
  const { userId } = useAuth();
  const { session } = useSession();
  // console.log("session",session);

  const userRole = checkUserRole(session);
  // console.log("userrole",userRole);
  const queries = useQuestionStore((state) => state.queries);
  const addQuestions = useQuestionStore((state) => state.addQueries);
  const removeQuery = useQuestionStore((state) => state.removeQuery);
  const addFetchFiles = useFetchFiles((state) => state.addFetchFiles);
  const fetchFiles = useFetchFiles((state) => state.fetchFiles);
  const [loading, setLoading] = useState<boolean>(false);
  const [fileFetchLoading, setFileFetchLoading] = useState<boolean>(false);

  const [value, setValue] = useState<string>("Qna");
  const [inputQuestion, setInputQuestion] = useState<boolean>(true);
  console.log("question", queries);
  const handleSubmit = () => {
    if (!inputQuestion) {
      setInputQuestion(true);
    } else {
      if (!userId) {
        document.getElementById("auth")?.click();
      } else {
        void router.push("/documents");
      }
    }
  };

  const className = () => {
    if (inputQuestion) {
      return queries.length > 0
        ? "text-[14px] self-end uppercase font-semibold w-[18%] text-[12px]"
        : "bg-gray-400 uppercase font-semibold text-[12px] hover:bg-gray-400 w-[18%]";
    } else {
      return "w-[18%] text-[12px] uppercase font-semibold";
    }
  };

  const handleFiles = async () => {
    setFileFetchLoading(true);
    if (fetchFiles.length > 0) {
      setFileFetchLoading(false);
    } else {
      try {
        const files = await backendClient.getFiles("/files/");
        console.log("files", files);
        addFetchFiles(files || []);
      } catch (e) {
        console.log("error deleting file", e);
      } finally {
        setFileFetchLoading(false);
      }
    }
  };

  return (
    <div className="gradient-background font-lora relative flex h-full w-screen flex-col items-center ">
      <Auth />
      <div className="absolute left-6 top-2 w-[180px]">
        <Image src="/speex.png" alt="Logo" width={180} height={20} />
      </div>

      <Container>
        <div className="mt-[100px] flex flex-col items-center">
          <h1 className="text-center text-5xl font-black">
            <span className="montserrat text-5xl font-black tracking-wide text-[#FFA554]">
              Solution Consultant
            </span>
            <span className="montserrat text-5xl font-black tracking-wide">
              {" "}
              App
            </span>
          </h1>
        </div>
      </Container>
      <Container className="mt-4 flex justify-center">
        <div className="flex w-[100%] gap-x-4 text-center text-xl font-thin text-gray-400">
          Hello! I&apos;m Pablosito, your assistant for cybersecurity, GDPR, and
          more. How can I help you today?
        </div>
      </Container>
      <Tabs
        value={value}
        onValueChange={setValue}
        className="mx-auto mt-10 w-[550px] "
      >
        <TabsList className="mx-auto flex w-full justify-center bg-[#FFF9F4]">
          <TabsTrigger
            value="Qna"
            className={
              value == "Qna" ? "w-1/2 bg-slate-800 shadow-md" : "w-1/2"
            }
          >
            QnA
          </TabsTrigger>
          <TabsTrigger value="excel" className="w-1/2">
            Queries
          </TabsTrigger>
          {userId && userRole === "org:admin" && (
            <TabsTrigger
              value="pdf"
              className="w-1/2"
              onClick={() => {
                handleFiles()
                  .then(() => {
                    console.log("Response saved successfully");
                  })
                  .catch((error) => {
                    console.error("Failed to save response", error);
                  });
              }}
            >
              Docs
            </TabsTrigger>
          )}
        </TabsList>
        <TabsContent value="Qna">
          <div className="mt-5 flex min-h-[320px] w-full flex-col items-center justify-between rounded-[16px] border-2 bg-white px-7 py-4 shadow-xl">
            <div className="w-full">
              <div className="mb-2 self-start">
                <h2 className="text-[18px] font-bold">Ask Questions</h2>
                <p className="mt-1 w-full text-[14px] text-gray-500">
                  You can ask me questions, and I&apos;ll do my best to provide
                  helpful answers.
                </p>
              </div>
              <div className="flexw-full mt-4 flex-col justify-between gap-y-6 px-1 py-2">
                {inputQuestion && (
                  // <div className="relative flex items-center gap-x-2 rounded-lg border border-gray-300 p-1">
                  //   <Input
                  //     type="text"
                  //     style={{
                  //       border: "none",
                  //       outline: "none",
                  //       boxShadow: "none",
                  //     }}
                  //     onKeyUp={(e) => {
                  //       if (e.key === "Enter") {
                  //         addQuestions([question]);
                  //         setQuestion("");
                  //       }
                  //     }}
                  //     placeholder="Ask question"
                  //     className="h-8 border-none py-3 hover:outline-none focus:outline-none focus:ring-0 focus-visible:ring-0 active:outline-none"
                  //     value={question}
                  //     onChange={(e) => setQuestion(e.target.value)}
                  //   />
                  //   <LuPlus
                  //     onClick={() => {
                  //       addQuestions([question]);
                  //       setQuestion("");
                  //     }}
                  //     className="absolute right-7 cursor-pointer text-2xl"
                  //   />
                  // </div>
                  <TagsInput
                    value={queries}
                    onChange={(ques: string[]) => {
                      console.log("ques", ques, queries);
                      if (ques.length > queries.length) {
                        addQuestions([ques[ques.length - 1] ?? ""]);
                      }
                    }}
                    onRemoved={(tag: string) => {
                      const quesInd = queries.indexOf(tag);
                      removeQuery(quesInd);
                    }}
                    classNames={{
                      tag: "bg-[#FFF0E3]",
                      input: "placeholder:text-[12px]",
                    }}
                    name="fruits"
                    placeHolder="Add questions here..."
                  />
                )}
                {/* <div className="relative flex items-center gap-x-6 rounded-lg bg-[#FFF0E3] px-6 py-2">
                <span>#</span>
                <span>Question</span>
              </div>
              <div className="flex max-h-[100px] flex-col gap-y-6 overflow-auto rounded-xl py-2">
                {inputQuestion && queries.length > 0 && (
                  <>
                    {queries.map((query, index) => {
                      return (
                        <div
                          key={index}
                          className="flex justify-between gap-x-6 border-b border-gray-500 px-6 pb-4"
                        >
                          <div className="flex items-center gap-7 text-[#371A00]">
                            <p className="text-[14px] font-medium text-gray-500">
                              {index + 1}
                            </p>
                            <p className="line-clamp-2 w-[280px] text-[14px] font-medium">
                              {query}
                            </p>
                          </div>
                          <div className="flex">
                            <Trash
                              onClick={() => removeQuery(index)}
                              className="my-auto h-5 w-5 cursor-pointer "
                            />
                          </div>
                        </div>
                      );
                    })}
                  </>
                )}
              </div> */}
              </div>
            </div>

            <div className="mx-auto mt-4 flex w-full flex-col items-end">
              <hr className="mb-4 ml-[-30px] mr-[-30px] w-[112%] border-gray-300" />
              <Button
                disabled={queries.length === 0}
                className={className()}
                onClick={handleSubmit}
              >
                {loading ? (
                  <div className="flex  items-center justify-center">
                    <div className="loader h-3 w-3 rounded-full border-2 border-gray-200 ease-linear"></div>
                  </div>
                ) : (
                  <>{!inputQuestion ? "Ask a question" : "Submit"}</>
                )}
              </Button>
            </div>
          </div>
        </TabsContent>
        {userId && userRole === "org:admin" && (
          <TabsContent value="pdf">
            <PdfInput fileFetchLoading={fileFetchLoading} setValue={setValue} />
          </TabsContent>
        )}

        <TabsContent value="excel">
          <ExcelInput />
        </TabsContent>
      </Tabs>
    </div>
  );
};
