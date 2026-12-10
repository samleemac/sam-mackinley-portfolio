import { cookies } from "next/headers";
import { DEFAULT_VIEW, VIEW_COOKIE, parseView, type View } from "./view";

/** The visitor's chosen view, or null if they haven't picked one yet. */
export async function getChosenView(): Promise<View | null> {
  const jar = await cookies();
  return parseView(jar.get(VIEW_COOKIE)?.value);
}

export async function getView(): Promise<View> {
  return (await getChosenView()) ?? DEFAULT_VIEW;
}
