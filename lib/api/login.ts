import {Login} from "@/lib/types/login"

export async function loginWithCredentials(userName: string, password: string): Promise<string> {
  const resp = await fetch(`${process.env.NEXT_PUBLIC_API_HOST}/api/account-service/login`, {
    method: "POST",
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      userName: userName,
      password: password,
    })
  })

  if (!resp.ok){
    const res: {error: {message: string}} = await resp.json()

    throw new Error(res.error.message)
  }

  const res: {data: Login} = await resp.json()

  return res.data.token
}