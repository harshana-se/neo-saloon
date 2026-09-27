import prisma from "@/lib/prisma";
import { compare } from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import * as jose from "jose";
 
export async function POST(request: NextRequest){
    const body = await request.json();
    
    console.log(body);
// Check if the email is provided    
if (body.email == null){
    return NextResponse.json({
        message : "Email is required"
    },{
        status: 422
    })
}
    // Check if the password is provided
    if (body.password == null){
        return NextResponse.json({
            message : "Password is required"
        },{
            status: 422
        })
    }

    // Find the user in the database by email
    const user = await prisma.user.findFirst({
        where: {
            email : body.email
        }
    })
    console.log(user);

    // Check if the user exists
    if(user == null){
        return NextResponse.json(
            {
            message : "User not found"
        },
        {
            status: 404
        }
    )
    }

    // Check if the user is active
    if(user.status != "ACTIVE"){
        return NextResponse.json({
            message : "Your account is disabled!!. Please contact the administrator."
        }, {
            status: 403
        })
    }

    // Check if the password is valid
    const isPasswordValid = await compare(body.password, user.password)
    
    if(isPasswordValid){

        // Update the last login time of the user
        await prisma.user.update({
            where : {
                id : user.id
            },
            data : {
                lastLogin : new Date()
            }
        })

        // Create a JWT token
        const secretText = process.env.JOSE_SECRET_KEY
        
        const secret = new TextEncoder().encode(secretText)
        
        const token = await new jose.SignJWT({
            id : user.id,
            email : user.email,
            firstName : user.firstName,
            lastName : user.lastName,
            role : user.role,
            privileges : user.privileges
        }).setProtectedHeader({alg : "HS256"}).sign(secret)

        console.log(token)
        // Set the token in the cookie
        const response = NextResponse.json({
            message : "Login successfull"
        })
        
        response.cookies.set({
        name: "login-token",
        value: "token",
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7, // 1 week
    });
    return response

    }
    // If the password is invalid, return an error response
    else{
        return NextResponse.json({
            message : "Invalid password"
        },{
            status: 401
        })
    }
    
} 