import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUser, isPrivileged } from "@/utils/authentication";
import bcrypt from "bcryptjs";

export async function GET(request: NextRequest) {

    const havePrivilege = await isPrivileged(request, "users:read")

    if(!havePrivilege){
        return NextResponse.json({
            message: "You do not have the privilege to view users."
        },{
            status:403
        })
    }
    

    // Fetch all users from the database, excluding the password field for security reasons
      const users = await prisma.user.findMany({
        select : {
             id: true,
             email: true,
             firstName: true,
             lastName: true, 
             phone: true,
             password: false,
             role : true,
             status : true,
             createsAt: true,
             lastLogin: true,
             privileges: true
        }
      })

      return NextResponse.json({
        message: "Users fetched successfully",
        users: users
      })
 
}

export async function POST(request: NextRequest){
    // email, firstName, lastName, password, phone(optional)

    const body = await request.json()

    if(body.email == null){
        return NextResponse.json({
            message:"Email is required"
        },{
            status: 422
        })
    }

    if(body.firstName == null){
        return NextResponse.json({
            message:"First name is required"
        },{
            status: 422
        })
    }  
    
    if(body.lastName == null){
        return NextResponse.json({
            message:"Last name is required"
        },{
            status: 422
        })
    }

    if(body.password == null){
        return NextResponse.json({
            message:"Password is required"
        },{
            status: 422
        })
    }

    const existingUser = await prisma.user.findUnique({
        where : {
            email : body.email
        }
    })

    if(existingUser != null){
        return NextResponse.json({
            message: "User with this email already exists"
        },{
            status: 409
        })
    }

    const passwordHash = await bcrypt.hash(body.password, 12)

    await prisma.user.create({
        data: {
            email : body.email,
            firstName : body.firstName,
            lastName : body.lastName,
            password : passwordHash,
            phone : body.phone || null
        }
    })

    return NextResponse.json({
        message: "User created successfully"
    },{
        status: 201
    })
}

export async function PUT(request : NextRequest){

    const id = request.nextUrl.searchParams.get("id")

    const requestedUser = await getUser(request)

    if(requestedUser == null){
        return NextResponse.json({
            message:"You are not logged in"
        },{
            status: 401
        })
    }

    if(requestedUser.id == id){
        //user trying to update own details

    }
    else{
        //user is trying to update someone else's account
    }
    
}
    
