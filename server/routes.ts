import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { ayrshareService } from "./services/ayrshare";
import { insertPostSchema, insertProfileSchema, insertMediaSchema } from "@shared/schema";
import { z } from "zod";
import multer from "multer";

const upload = multer({ storage: multer.memoryStorage() });

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Profile routes
  app.get('/api/profiles', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profiles = await storage.getUserProfiles(userId);
      res.json(profiles);
    } catch (error) {
      console.error("Error fetching profiles:", error);
      res.status(500).json({ message: "Failed to fetch profiles" });
    }
  });

  app.post('/api/profiles', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profileData = insertProfileSchema.parse({
        ...req.body,
        userId,
      });

      // Create profile in Ayrshare if title is provided
      let profileKey = req.body.profileKey;
      if (!profileKey && req.body.title) {
        try {
          const ayrshareProfile = await ayrshareService.createProfile({
            title: req.body.title,
            platforms: req.body.platforms,
          });
          profileKey = ayrshareProfile.profileKey;
        } catch (error) {
          console.error("Error creating Ayrshare profile:", error);
          // Continue without Ayrshare profile key
        }
      }

      const profile = await storage.createProfile({
        ...profileData,
        profileKey,
      });

      res.json(profile);
    } catch (error) {
      console.error("Error creating profile:", error);
      res.status(500).json({ message: "Failed to create profile" });
    }
  });

  app.delete('/api/profiles/:id', isAuthenticated, async (req: any, res) => {
    try {
      const profileId = req.params.id;
      const profile = await storage.getProfile(profileId);
      
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }

      // Delete from Ayrshare if profileKey exists
      if (profile.profileKey) {
        try {
          await ayrshareService.deleteProfile(profile.profileKey);
        } catch (error) {
          console.error("Error deleting Ayrshare profile:", error);
          // Continue with local deletion
        }
      }

      await storage.deleteProfile(profileId);
      res.json({ message: "Profile deleted successfully" });
    } catch (error) {
      console.error("Error deleting profile:", error);
      res.status(500).json({ message: "Failed to delete profile" });
    }
  });

  // Post routes
  app.get('/api/posts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = req.query.limit ? parseInt(req.query.limit) : undefined;
      const posts = await storage.getUserPosts(userId, limit);
      res.json(posts);
    } catch (error) {
      console.error("Error fetching posts:", error);
      res.status(500).json({ message: "Failed to fetch posts" });
    }
  });

  app.post('/api/posts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const postData = insertPostSchema.parse({
        ...req.body,
        userId,
        status: req.body.scheduleTime ? 'scheduled' : 'draft',
      });

      // Create post in database first
      const post = await storage.createPost(postData);

      // If not scheduled, publish immediately
      if (!req.body.scheduleTime) {
        try {
          const ayrshareData = {
            post: postData.content,
            platforms: postData.platforms,
            mediaUrls: postData.mediaUrls,
            profileKey: req.body.profileKey,
          };

          const ayrshareResponse = await ayrshareService.createPost(ayrshareData);
          
          // Update post with Ayrshare response
          const updatedPost = await storage.updatePost(post.id, {
            status: ayrshareResponse.status === 'success' ? 'published' : 'failed',
            publishedTime: ayrshareResponse.status === 'success' ? new Date() : undefined,
            ayrshareId: ayrshareResponse.id,
            ayrshareResponse: ayrshareResponse as any,
          });

          res.json(updatedPost);
        } catch (ayrshareError) {
          console.error("Error publishing to Ayrshare:", ayrshareError);
          await storage.updatePost(post.id, {
            status: 'failed',
            ayrshareResponse: { error: (ayrshareError as Error).message } as any,
          });
          res.status(500).json({ message: "Failed to publish post", error: (ayrshareError as Error).message });
        }
      } else {
        // Schedule the post
        const updatedPost = await storage.updatePost(post.id, {
          status: 'scheduled',
        });
        res.json(updatedPost);
      }
    } catch (error) {
      console.error("Error creating post:", error);
      res.status(500).json({ message: "Failed to create post" });
    }
  });

  app.get('/api/posts/scheduled', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const scheduledPosts = await storage.getScheduledPosts(userId);
      res.json(scheduledPosts);
    } catch (error) {
      console.error("Error fetching scheduled posts:", error);
      res.status(500).json({ message: "Failed to fetch scheduled posts" });
    }
  });

  app.delete('/api/posts/:id', isAuthenticated, async (req: any, res) => {
    try {
      const postId = req.params.id;
      const post = await storage.getPost(postId);
      
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      // Delete from Ayrshare if published
      if (post.ayrshareId) {
        try {
          await ayrshareService.deletePost({
            id: post.ayrshareId,
            platforms: post.platforms,
          });
        } catch (error) {
          console.error("Error deleting from Ayrshare:", error);
          // Continue with local deletion
        }
      }

      await storage.deletePost(postId);
      res.json({ message: "Post deleted successfully" });
    } catch (error) {
      console.error("Error deleting post:", error);
      res.status(500).json({ message: "Failed to delete post" });
    }
  });

  // Analytics routes
  app.get('/api/analytics', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const days = req.query.days ? parseInt(req.query.days) : 30;
      
      // Get analytics from database
      const analyticsData = await storage.getUserAnalytics(userId, days);
      
      // Try to get fresh analytics from Ayrshare
      try {
        const ayrshareAnalytics = await ayrshareService.getAnalytics({
          lastDays: days,
        });
        
        // Process and store new analytics data
        if (ayrshareAnalytics.analytics) {
          for (const item of ayrshareAnalytics.analytics) {
            await storage.createAnalytics({
              userId,
              platform: item.platform,
              likes: item.likes || 0,
              shares: item.shares || 0,
              comments: item.comments || 0,
              reach: item.reach || 0,
              impressions: item.impressions || 0,
            });
          }
        }
      } catch (error) {
        console.error("Error fetching Ayrshare analytics:", error);
        // Continue with existing data
      }

      // Calculate summary stats
      const totalPosts = analyticsData.length;
      const totalEngagement = analyticsData.reduce((sum, item) => 
        sum + (item.likes || 0) + (item.shares || 0) + (item.comments || 0), 0
      );
      const totalReach = analyticsData.reduce((sum, item) => sum + (item.reach || 0), 0);
      const totalImpressions = analyticsData.reduce((sum, item) => sum + (item.impressions || 0), 0);
      
      // Group by platform
      const platformBreakdown = analyticsData.reduce((acc, item) => {
        if (!acc[item.platform]) {
          acc[item.platform] = {
            posts: 0,
            engagement: 0,
            reach: 0,
            impressions: 0,
          };
        }
        
        acc[item.platform].posts += 1;
        acc[item.platform].engagement += (item.likes || 0) + (item.shares || 0) + (item.comments || 0);
        acc[item.platform].reach += item.reach || 0;
        acc[item.platform].impressions += item.impressions || 0;
        
        return acc;
      }, {} as Record<string, any>);

      res.json({
        total_posts: totalPosts,
        total_engagement: totalEngagement,
        total_reach: totalReach,
        total_impressions: totalImpressions,
        platform_breakdown: platformBreakdown,
        analytics: analyticsData,
      });
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // History routes
  app.get('/api/history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const platform = req.query.platform as string;
      const days = req.query.days ? parseInt(req.query.days as string) : 30;
      
      // Get history from Ayrshare
      try {
        const ayrshareHistory = await ayrshareService.getHistory({
          platform,
          lastDays: days,
        });
        
        res.json(ayrshareHistory);
      } catch (error) {
        console.error("Error fetching Ayrshare history:", error);
        
        // Fallback to local posts
        const localPosts = await storage.getUserPosts(userId, 50);
        const formattedPosts = localPosts
          .filter(post => post.status === 'published')
          .map(post => ({
            id: post.id,
            platform: post.platforms.join(', '),
            post: post.content,
            postDate: post.publishedTime?.toISOString() || post.createdAt.toISOString(),
            likes: 0,
            shares: 0,
            comments: 0,
          }));
        
        res.json({
          status: 'success',
          posts: formattedPosts,
        });
      }
    } catch (error) {
      console.error("Error fetching history:", error);
      res.status(500).json({ message: "Failed to fetch history" });
    }
  });

  // Media routes
  app.post('/api/media/upload', isAuthenticated, upload.single('file'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const userId = req.user.claims.sub;
      
      // Upload to Ayrshare
      try {
        const ayrshareResponse = await ayrshareService.uploadMedia({
          buffer: req.file.buffer,
          originalName: req.file.originalname,
          mimeType: req.file.mimetype,
        });

        // Store in database
        const media = await storage.createMedia({
          userId,
          filename: req.file.filename || `upload_${Date.now()}`,
          originalName: req.file.originalname,
          mimeType: req.file.mimetype,
          fileSize: req.file.size,
          url: ayrshareResponse.url || '',
          ayrshareMediaId: ayrshareResponse.mediaId,
        });

        res.json(media);
      } catch (ayrshareError) {
        console.error("Error uploading to Ayrshare:", ayrshareError);
        res.status(500).json({ message: "Failed to upload media", error: (ayrshareError as Error).message });
      }
    } catch (error) {
      console.error("Error uploading media:", error);
      res.status(500).json({ message: "Failed to upload media" });
    }
  });

  app.get('/api/media', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const media = await storage.getUserMedia(userId);
      res.json(media);
    } catch (error) {
      console.error("Error fetching media:", error);
      res.status(500).json({ message: "Failed to fetch media" });
    }
  });

  app.delete('/api/media/:id', isAuthenticated, async (req: any, res) => {
    try {
      const mediaId = req.params.id;
      await storage.deleteMedia(mediaId);
      res.json({ message: "Media deleted successfully" });
    } catch (error) {
      console.error("Error deleting media:", error);
      res.status(500).json({ message: "Failed to delete media" });
    }
  });

  // Team routes
  app.get('/api/team', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const teamMembers = await storage.getTeamMembers(userId);
      res.json(teamMembers);
    } catch (error) {
      console.error("Error fetching team members:", error);
      res.status(500).json({ message: "Failed to fetch team members" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
