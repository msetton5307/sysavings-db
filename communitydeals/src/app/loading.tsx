'use client'

import Header from "@/components/header"
import { CSSProperties } from "react";
import { ClipLoader } from "react-spinners"
const override: CSSProperties = {
	display: "block",
	margin: "100px auto",
	borderColor: "red",
};
export default function Loading() {
  return (
    <div>
        <Header search={false} />
        <ClipLoader
					color={"red"}
					loading={true}
					cssOverride={override}
					size={80}
					aria-label="Loading Spinner"
					data-testid="loader"
				/>
    </div>
  )
}
